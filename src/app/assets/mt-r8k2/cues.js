// Each note is [offset, frequency, duration, level]. Schedule the whole pattern
// on the audio clock so a busy UI cannot stretch the gaps between beeps.
const patterns = new Map([
  ['ready',  [[0, 660, .18, .7]]],
  ['go',     [[0, 1320, .9, 1]]],
  ['end',    [[0, 1320, 1.8, 1]]],
  ['half',   [[0, 660, .15, .7]]],
  ['minute', [[0, 660, .15, .7]]],
  ['thirty', [[0, 660, .14, .7], [.22, 660, .14, .7]]],
  ['ten',    [[0, 880, .12, .8], [.20, 880, .12, .8], [.40, 880, .12, .8]]],
  ['tick',   [[0, 880, .3, .9]]],
  ['switch', [[0, 660, .16, .9], [.22, 990, .27, .9]]],
  ['done',   [[0, 880, .9, 1], [1.15, 880, .9, 1], [2.3, 1320, 1.8, 1]]],
  ['test',   [[0, 880, .18, .9], [.26, 1320, .4, 1]]]
]);
const calls = {
  ready: 'Get ready', go: 'Roll', end: 'Rest', half: 'Halfway',
  minute: 'One minute', thirty: 'Thirty seconds', ten: 'Ten seconds',
  switch: 'Switch partners', done: 'Class complete', test: 'Sound check'
};

let context, speech, speechTimer, generation = 0;
const notes = new Set();

// Call directly from the start or sound-test gesture. iOS needs a sample
// started in that gesture, even if resume() has not resolved yet.
export async function unlockSound() {
  let timeout;
  try {
    if (!context || context.state === 'closed') {
      const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Audio) return false;
      context = new Audio();
    }
    const audio = context;
    const resumed = audio.state === 'running' ? true :
      audio.resume().then(() => audio.state === 'running', () => false);
    const source = audio.createBufferSource();
    source.buffer = audio.createBuffer(1, 1, audio.sampleRate);
    source.connect(audio.destination);
    source.onended = () => source.disconnect();
    source.start(0);
    if (audio.state === 'running') return true;
    // Some browsers leave resume pending indefinitely without a gesture.
    return await Promise.race([resumed, new Promise(resolve => {
      timeout = setTimeout(() => resolve(false), 750);
    })]);
  } catch {
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

function tone(start, hz, duration, level) {
  const gain = context.createGain();
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = hz * 3.2;
  filter.connect(gain);
  gain.connect(context.destination);
  // Leave headroom for the combined oscillators. Ramp both edges to avoid clicks.
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(level * .4, start + .006);
  gain.gain.setValueAtTime(level * .4, start + duration - .03);
  gain.gain.linearRampToValueAtTime(0, start + duration);
  const sources = ['sine', 'square'].map(type => {
    const source = context.createOscillator();
    source.type = type;
    source.frequency.value = hz;
    source.connect(filter);
    return source;
  });
  const stop = () => {
    if (!notes.delete(stop)) return;
    gain.disconnect();
    filter.disconnect();
    for (const source of sources) {
      source.disconnect();
      try { source.stop(); } catch {}
    }
  };
  notes.add(stop);
  sources[0].onended = stop;
  for (const source of sources) {
    source.start(start);
    source.stop(start + duration + .01);
  }
}

export function silence() {
  generation++;
  clearTimeout(speechTimer);
  for (const stop of notes) stop();
  if (speech) {
    speech = null;
    try { globalThis.speechSynthesis.cancel(); } catch {}
  }
}

function speak(text, volume) {
  try {
    const line = new SpeechSynthesisUtterance(text);
    line.lang = 'en-GB';
    line.volume = volume;
    line.onend = line.onerror = () => { if (speech === line) speech = null; };
    speech = line;
    globalThis.speechSynthesis.speak(line);
  } catch { speech = null; }
}

export function cue(name, { volume = 1, voice = false, text } = {}) {
  const pattern = patterns.get(name);
  if (!pattern || !(volume > 0)) return;
  silence();
  const id = generation;
  const level = Math.min(1, volume);
  const play = ok => {
    if (id !== generation) return;
    let delay = 0;
    if (ok) {
      try {
        const now = context.currentTime;
        for (const [offset, hz, length, amplitude] of pattern) {
          tone(now + offset, hz, length, amplitude * level);
          delay = (offset + length) * 1000 + 40;
        }
      } catch { /* An OS interruption must never interrupt the timer. */ }
    }
    const words = text ?? calls[name];
    if (voice && words) {
      speechTimer = setTimeout(() => {
        if (id === generation) speak(words, level);
      }, delay);
    }
  };
  if (context?.state === 'running') play(true);
  else unlockSound().then(play);
}

let wanted = false, lock = null, pending = Promise.resolve();
async function syncScreen() {
  if (!wanted || globalThis.document?.hidden) {
    if (lock && !lock.released) await lock.release();
    lock = null;
    return !wanted;
  }
  if (lock && !lock.released) return true;
  const api = globalThis.navigator?.wakeLock;
  if (!api) return false;
  const sentinel = await api.request('screen');
  if (!wanted || globalThis.document?.hidden) {
    await sentinel.release();
    return false;
  }
  lock = sentinel;
  sentinel.addEventListener('release', () => {
    if (lock === sentinel) lock = null;
  }, { once: true });
  return !sentinel.released;
}

export async function wake(on) {
  wanted = Boolean(on);
  // Serialize requests, including a stop while the OS is granting a lock.
  pending = pending.then(syncScreen).catch(() => false);
  return (await pending) && wanted === Boolean(on);
}

function recoverAudio() {
  if (context && context.state !== 'running') void unlockSound();
}
function recover() {
  if (wanted) void wake(true);
  if (!globalThis.document?.hidden) recoverAudio();
}
globalThis.document?.addEventListener('visibilitychange', recover);
globalThis.document?.addEventListener('click', recoverAudio, { passive: true });
globalThis.addEventListener?.('pageshow', recover);
globalThis.addEventListener?.('focus', recover);
