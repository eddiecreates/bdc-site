import test from 'node:test'
import assert from 'node:assert/strict'
import {preset,starterClasses,starterTimers,compose,begin,advance,remaining,finishAt,pause,skip,addTime,fmt} from '../../app/assets/mt-r8k2/session.js'
const now=new Date(2026,0,7,20,3,50).getTime()
const session=(b,prep=10)=>compose({name:'Test',blocks:[b]},{prep},new Map(),1,now)
test('open mat gives 35 min plus independent preparation',()=>{
  const p=session(preset('roll'))
  assert.equal(p.total,2100);assert.equal(p.rows.length,6)
  assert.equal(finishAt(begin(p,now),now),now+2110000)
})
test('blank music with end time 20:30 divides evenly and finishes at the second',()=>{
  const p=session(preset('roll',{mode:'fit',by:'end',end:'20:30'}))
  assert.equal(p.total,1560);assert.deepEqual(p.rows.map(r=>r.sec),[264,264,264,264,264])
  const r=begin(p,now)
  advance(r,now+1569000);assert.equal(remaining(r,now+1569000),1000)
  advance(r,now+1570000);assert.equal(r.i,r.steps.length)
  assert.ok(session(preset('roll',{mode:'fit',by:'end',end:'19:00'})).error)
})
test('an elapsed end time always wins even after adding time or pausing',()=>{
  const r=begin(session(preset('roll',{mode:'fit',by:'end'})),now)
  assert.ok(addTime(r,30000,now))
  pause(r,now+500)
  advance(r,now+1570000);assert.equal(r.i,r.steps.length)
})
test('full class is 60 minutes with each block getting its own timer',()=>{
  const p=compose(starterClasses()[0],{prep:0},new Map(),1,now)
  assert.equal(p.total,3600)
  const r=begin(p,now)
  advance(r,now+1600500);assert.equal(r.steps[r.i].at,2)
  assert.equal(remaining(r,now+1600500),34500)
  advance(r,now+3600000);assert.equal(r.i,r.steps.length)
})
test('pause freezes countdown, add time and skip update without stale transitions',()=>{
  const r=begin(session(preset('roll')),now)
  pause(r,now+5000);addTime(r,30000,now+5001);advance(r,now+1000000)
  assert.equal(remaining(r,now+1000000),35000)
  skip(r,now+1000000);assert.equal(r.steps[r.i].type,'work')
  assert.equal(remaining(r,now+1000000),300000)
  pause(r,now+1000500);pause(r,now+1000800)
  advance(r,now+1300301)
  assert.equal(r.steps[r.i].type,'rest')
  assert.equal(remaining(r,now+1300301),59999)
})
test('shark tank has no gaps and no phantom final rest',()=>{
  const r=begin(session(preset('shark'),0),now)
  advance(r,now+450000)
  assert.equal(r.i,7);assert.equal(r.steps.length,10)
  assert.equal(fmt(remaining(r,now+450000)/1000),'0:30')
})
test('playlist preview and start agree across reloads and song/fit modes',()=>{
  const list=[230.6,220.7,208,310,227,275,312].map((sec,i)=>({sec,name:'item'+i,uri:'song'+i}))
  const lib=new Map([['all',list]])
  const item=starterTimers()[5];item.blocks[0].playlists.roll='all'
  for(const mode of ['song','fit','time']){
    item.blocks[0].mode=mode
    const plan=compose(item,{prep:5},lib,5678,now)
    const clock=begin(JSON.parse(JSON.stringify(plan)),now)
    assert.deepEqual(clock.plan.rows,plan.rows)
    advance(clock,now+Math.round((plan.prep+plan.total)*1000));assert.equal(clock.i,clock.steps.length)
  }
})
