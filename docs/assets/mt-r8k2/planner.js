// All calculations use integer milliseconds so a long list of fractional
// track durations does not accumulate rounding errors at the final bell.
const ms = seconds => Math.round(seconds * 1000);
const duration = track => ms(track.sec);
const key = track => track.uri || track.id;
const limit = 1000;

function randomSource(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let x = Math.imul(state ^ (state >>> 15), state | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

function order(list, random, match = 0) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  if (match) copy.sort((a, b) => Math.abs(duration(a) - match) - Math.abs(duration(b) - match));
  return copy;
}

function unique(list, min, max) {
  const seen = new Set();
  return (list || []).filter(t => {
    if (!t || !key(t) || seen.has(key(t)) || !Number.isFinite(t.sec)
      || duration(t) < 1 || t.sec < min || t.sec > max) return false;
    seen.add(key(t));
    return true;
  });
}

// Keep the chosen finisher available if the two playlists overlap.
function take(list, played, reserve) {
  if (!list.length) return null;
  const pick = () => list.find(t => !played.has(key(t)) && key(t) !== reserve)
    || list.find(t => !played.has(key(t)));
  let chosen = pick();
  if (!chosen) {
    played.clear();
    chosen = pick();
  }
  played.add(key(chosen));
  return chosen;
}

function breaks(rest, list, random, match) {
  const music = order(list, random, match && rest > 0 ? rest : 0);
  const played = new Set();
  return () => {
    const restTrack = rest ? take(music, played) : null;
    return { restTrack, rest: rest < 0 ? duration(restTrack) : rest };
  };
}

function makeRound(sec, track = null) {
  return { sec, track, rest: 0, restTrack: null };
}

function counted({count, work, mode, match, lists, random, rest}) {
  const near = mode === 'time' && match ? work : 0;
  const roll = order(lists.roll, random, near);
  const intro = order(lists.intro, random, near);
  const hype = order(lists.hype, random, near);
  const nextBreak = breaks(rest, lists.rest, random, match);
  const played = new Set();
  return Array.from({length: count}, (_, i) => {
    const last = i === count - 1;
    const pool = last && hype.length ? hype : i === 0 && intro.length ? intro : roll;
    const track = take(pool, played, !last && hype.length ? key(hype[0]) : undefined);
    const round = makeRound(mode === 'song' && track ? duration(track) : work, track);
    if (!last) Object.assign(round, nextBreak());
    return round;
  });
}

// Choose the count whose normal schedule comes closest. Divide *all* the
// available work time between those rounds, including any leftover seconds.
function timedFit(options) {
  const {target, work, rest, lists, random, match} = options;
  const nextBreak = breaks(rest, lists.rest, random, match);
  const intervals = [];
  let restTotal = 0;
  while (intervals.length + 1 < limit) {
    const next = nextBreak();
    const total = work * (intervals.length + 1) + restTotal;
    if (total + (work + next.rest) / 2 > target || restTotal + next.rest >= target) break;
    intervals.push(next);
    restTotal += next.rest;
  }
  const count = intervals.length + 1;
  const available = target - restTotal;
  const rounds = counted({...options, count, rest: 0, mode: 'time'});
  // Share whole seconds first, leaving at most one fractional duration.
  const unit = available >= count * 1000 ? 1000 : 1;
  const share = Math.floor(available / count / unit) * unit;
  const extra = available - share * count;
  rounds.forEach((r, i) => {
    r.sec = share + Math.min(unit, Math.max(0, extra - i * unit));
    if (intervals[i]) Object.assign(r, intervals[i]);
  });
  return rounds;
}

// Binary search for the two closest unused endings, one on each side of
// the target. A duplicate is allowed only when all endings were played.
function endings(sorted, played, desired) {
  let lo = 0, hi = sorted.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (duration(sorted[mid]) < desired) lo = mid + 1;
    else hi = mid;
  }
  let a = lo - 1, b = lo;
  while (a >= 0 && played.has(key(sorted[a]))) a--;
  while (b < sorted.length && played.has(key(sorted[b]))) b++;
  if (a < 0 && b === sorted.length) return [sorted[lo-1], sorted[lo]];
  return [sorted[a], sorted[b]];
}

function fitTracks(options, warnings) {
  const {lists, random, target, rest, match, exact, min} = options;
  const sorted = tracks => order(tracks, random).sort((a,b) => duration(a) - duration(b));
  const end = sorted(lists.hype.length ? lists.hype : lists.roll);
  const solo = !lists.hype.length && lists.intro.length ? sorted(lists.intro) : end;
  const smallest = Math.min(30000, duration(end[0]) / 2);
  const poolSize = lists.roll.length + lists.rest.length + lists.intro.length;
  const trials = Math.max(4, Math.min(96, Math.floor(120000 / poolSize)));
  let best = null;

  // Explore different orders, checking the best closing track at every
  // prefix. The seed makes a preview and its eventual start identical.
  for (let trial = 0; trial < trials; trial++) {
    const prefix = [], played = new Set();
    const roll = order(lists.roll, random);
    const intro = lists.intro.length ? order(lists.intro, random) : roll;
    const reserve = lists.hype.length ? key(end[Math.floor(random() * end.length)]) : undefined;
    const nextBreak = breaks(rest, lists.rest, random, match);
    let elapsed = 0, pauseTotal = 0;
    for (let n = 1; n <= limit; n++) {
      const choices = n === 1 ? solo : end;
      if (exact && n > 1 && target - pauseTotal < n * smallest) break;
      for (const t of endings(choices, played, target - elapsed)) {
        if (!t) continue;
        const delta = elapsed + duration(t) - target;
        // A hard finish can shorten a song, but cannot lengthen it.
        const short = exact && delta < 0;
        const score = Math.abs(delta);
        if (!best || (best.short && !short) || (short === best.short &&
          (score < best.score || (score === best.score && delta < best.delta)))) {
          best = {short, score, delta, rounds: [...prefix, makeRound(duration(t), t)]};
          if (delta === 0) return best.rounds;
        }
      }
      if ((choices === end && elapsed + duration(end[0]) >= target) || elapsed >= target) break;
      const track = take(n === 1 ? intro : roll, played, reserve);
      const round = {...makeRound(duration(track), track), ...nextBreak()};
      prefix.push(round);
      elapsed += round.sec + round.rest;
      pauseTotal += round.rest;
    }
  }

  const {rounds, delta} = best;
  const last = rounds.at(-1);
  if (!exact) {
    if (Math.abs(delta) >= 1000) {
      const s = Math.round(Math.abs(delta) / 1000);
      const difference = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
      warnings.add('Finishing the song ends this block ' + difference + (delta > 0 ? ' late.' : ' early.'));
    }
  } else if (delta < 0) {
    // A single rest can be longer than the remaining time.
    last.sec -= delta;
    warnings.add('The last round continues after its song to finish on time.');
  } else if (rounds.length === 1 || last.sec - delta >= Math.max(ms(min), last.sec / 2)) {
    last.sec -= delta;
    warnings.add('The final track stops early to finish on time.');
  } else {
    // Protect against a tiny final round. Shorten the latest rounds first,
    // keeping each above the preferred minimum if the schedule permits.
    let remaining = delta;
    for (let i = rounds.length - 1; i >= 0 && remaining; i--) {
      const cut = Math.min(remaining, Math.max(0, rounds[i].sec - Math.max(ms(min), Math.ceil(rounds[i].sec / 2))));
      rounds[i].sec -= cut;
      remaining -= cut;
    }
    if (remaining) {
      let total = rounds.reduce((sum,r) => sum + r.sec, 0);
      for (const r of rounds) {
        const cut = Math.round(r.sec * remaining / total);
        total -= r.sec;
        r.sec -= cut;
        remaining -= cut;
      }
    }
    warnings.add('Some tracks stop early to keep the rounds balanced.');
  }
  return rounds;
}

export function planBlock(block = {}, pools = {}, seed = 0) {
  const warnings = new Set();
  const mode = block.mode || 'time';
  const count = Math.max(1, Math.min(limit, Math.floor(Number(block.count) || 1)));
  const work = Number.isFinite(ms(block.work)) && ms(block.work) > 0 ? ms(block.work) : 300000;
  const target = Number.isFinite(ms(block.target)) && block.target > 0 ? Math.max(1, ms(block.target)) : count * work;
  let rest = Number(block.rest) === -1 ? -1 : Number.isFinite(ms(block.rest)) ? Math.max(0, ms(block.rest)) : 0;
  const min = mode === 'time' ? 0 : Math.max(0, Number(block.min) || 0);
  const max = mode === 'time' ? Infinity : Number(block.max) || Infinity;
  const lists = {
    roll: unique(pools.roll, min, max),
    intro: unique(pools.intro, min, max),
    hype: unique(pools.hype, min, max),
    rest: unique(pools.rest, 0, Infinity)
  };
  if (rest < 0 && !lists.rest.length) {
    rest = 60000;
    if (mode === 'fit' || count > 1) warnings.add('No rest tracks available. Using 1:00 rests.');
  }
  if (mode !== 'time') {
    if (pools.intro?.length && !lists.intro.length) warnings.add('No opener fits the selected length range.');
    if (pools.hype?.length && !lists.hype.length) warnings.add('No final track fits the selected length range.');
  }
  const options = {
    mode, count, work, target, rest, lists, min, match: block.match !== false,
    exact: block.finish !== 'song', random: randomSource(seed)
  };
  const rounds = mode !== 'fit' ? counted(options)
    : lists.roll.length ? fitTracks(options, warnings) : timedFit(options);
  if ((mode === 'song' || (mode === 'fit' && pools.roll?.length)) && rounds.some(r => !r.track)) {
    warnings.add('No eligible rolling tracks. Using timed rounds where needed.');
  }
  return {
    rounds: rounds.map(r => ({...r, sec: r.sec / 1000, rest: r.rest / 1000})),
    warnings: [...warnings]
  };
}
