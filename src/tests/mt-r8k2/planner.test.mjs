import test from 'node:test';
import assert from 'node:assert/strict';
import {planBlock} from '../../app/assets/mt-r8k2/planner.js';

const song = (sec, id = sec) => Object.freeze({
  uri: 'spotify:track:' + id, name: 'Track ' + id, artist: 'Example', sec
});
const base = {mode:'fit', work:300, rest:60, target:1560, min:150, max:540, finish:'exact'};
const total = p => p.rounds.reduce((sum,r) => sum + Math.round(1000*r.sec) + Math.round(1000*r.rest), 0) / 1000;
const tracks = p => p.rounds.map(r => r.track);

test('the 26-minute offline plan uses all the available time with equal work periods', () => {
  const p = planBlock(base, {}, 1);
  assert.equal(total(p), 1560);
  assert.deepEqual(p.rounds.map(r => r.sec), [264,264,264,264,264]);
  assert.deepEqual(p.rounds.map(r => r.rest), [60,60,60,60,0]);
  assert.ok(p.rounds.every(r => !r.track && !r.restTrack));
  assert.deepEqual(p.warnings, []);
});

test('fixed rounds match by duration but do not drift with the tracks', () => {
  const p = planBlock({...base, mode:'time', count:4, match:true}, {
    roll:[song(320), song(299), song(280.3), song(299)], rest:[song(120),song(61)]
  });
  assert.deepEqual(tracks(p).map(t => t.sec), [299,280.3,320,299]);
  assert.deepEqual(p.rounds.map(r => r.restTrack?.sec), [61,120,61,undefined]);
  assert.equal(total(p), 1380);
});

test('one eligible song per round, preserving milliseconds and a whole rest song', () => {
  const p = planBlock({...base, mode:'song', count:2, rest:-1}, {
    roll:[song(149), song(150.017), song(540), song(540.001)], rest:[song(42.117)]
  });
  assert.deepEqual(p.rounds.map(r => r.sec).sort((a,b)=>a-b), [150.017,540]);
  assert.equal(total(p), 732.134);
  assert.equal(p.rounds.at(-1).restTrack, null);
  assert.deepEqual(p.warnings, []);
});

test('unavailable tracks and rests fall back to explicit timing with warnings', () => {
  const p = planBlock({...base, mode:'song', count:2, rest:-1}, {
    roll:[null, song(0), song(1), song(1e6), song(NaN)], rest:[null]
  });
  assert.equal(total(p), 660);
  assert.equal(p.warnings.length, 2);
  assert.ok(p.rounds.every(r => !r.track && !r.restTrack));
});

test('no duplicates until the pool is exhausted, including overlapping bookends', () => {
  const [a,b,c] = [song(231),song(232),song(233)];
  const pools = {intro:[a], roll:[a,a,b,c], hype:[c]};
  for (const mode of ['song','time','fit']) {
    const p = planBlock({...base, count:3, mode, target:816}, pools, 8);
    assert.deepEqual(tracks(p), [a,b,c]);
    assert.equal(total(p), mode === 'time' ? 1020 : 816);
  }
  const p = planBlock({...base, mode:'song', count:7}, {roll:pools.roll}, 8);
  for (let i of [0,3]) assert.equal(new Set(tracks(p).slice(i,i+3)).size,3);
});

test('solo rounds respect the finisher and no-rest never adds an extra interval', () => {
  const pools = {intro:[song(200)],roll:[song(210)],hype:[song(225)],rest:[song(90)]};
  for (const mode of ['time','song','fit']) {
    const p = planBlock({...base, mode, target:225, count:1, rest:0}, pools);
    assert.deepEqual(tracks(p), pools.hype);
    assert.equal(p.rounds[0].rest,0);
    assert.equal(p.rounds[0].restTrack,null);
  }
  const p = planBlock({...base, mode:'time', count:7, work:60, rest:0}, pools);
  assert.equal(total(p),420);
});

test('exact and whole-song finishes report 26:00 and 27:45 respectively', () => {
  const pools = {roll:[song(285)]};
  const exact = planBlock(base, pools);
  const free = planBlock({...base,finish:'song'}, pools);
  assert.equal(total(exact),1560);
  assert.equal(exact.rounds.at(-1).sec,180);
  assert.ok(exact.warnings.some(w => /early/.test(w)));
  assert.equal(total(free),1665);
  assert.ok(free.rounds.every(r => r.track.sec === r.sec));
  assert.ok(free.warnings.some(w => /1:45 late/.test(w)));
});

test('whole-song mode can end early when that is the nearest finish', () => {
  const p = planBlock({...base, finish:'song',target:680}, {roll:[song(300)]});
  assert.equal(total(p),660);
  assert.ok(p.warnings.some(w => /0:20 early/.test(w)));
});

test('short blocks and awkward gaps do not produce a tiny trailing round', () => {
  for (const pools of [{},{roll:[song(300)]}]) {
    const p = planBlock({...base, target:22.625}, pools);
    assert.equal(total(p),22.625);
    assert.equal(p.rounds.length,1);
  }
  const p = planBlock({...base,target:370}, {roll:[song(300)]});
  assert.equal(total(p),370);
  assert.ok(p.rounds.every(r => r.sec >= 150));
});

test('plans are deterministic per seed and leave inputs unchanged', () => {
  const config = Object.freeze({...base, mode:'song',count:8});
  const pools = Object.freeze({roll:Object.freeze(Array.from({length:40},(_,i)=>song(240+i)))});
  const a = planBlock(config,pools,1);
  assert.deepEqual(a,planBlock(config,pools,1));
  assert.notDeepEqual(a,planBlock(config,pools,2));
  assert.equal(pools.roll[0].sec,240);
});

test('varied exact plans preserve deadlines, whole rests, and positive work intervals', () => {
  for (let seed = 1; seed <= 220; seed++) {
    const target = ((seed*13319)%7200)+0.427;
    const rest = [0,15,60,120,-1][seed%5];
    const pools = {
      roll: seed%3 ? [song(187.88),song(239.982),song(356.927),song(450.123)] : [],
      intro: seed%4 ? [] : [song(260.193)], hype: seed%5 ? [song(410.054)] : [],
      rest:[song(17.118),song(125.003),song(240.921)]
    };
    const p = planBlock({...base,target,rest},pools,seed);
    assert.equal(total(p),target,'seed '+seed);
    assert.ok(p.rounds.every(r => r.sec>0 && Number.isFinite(r.sec)));
    for (const r of p.rounds.slice(0,-1)) assert.equal(r.rest,rest === -1 ? r.restTrack.sec : rest);
    assert.equal(p.rounds.at(-1).rest,0);
    assert.equal(p.rounds.at(-1).restTrack,null);
  }
});
