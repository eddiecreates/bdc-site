// Spotify Connect sets an absolute device level. It has no timed fade command.
// Use a few bounded steps and keep both the clock and the cue audio independent.
const duration = 2500
const levels = [.08, .28, .52, .76, 1]

// Short rests shorten both ramps. Edits to the remaining time take effect on
// the next tick, so extending a rest during fade-out brings the music back up.
export function restLevel(elapsed, left, fadeIn = true) {
  const span = Math.min(duration, (elapsed + left) / 2)
  if (left <= 0 || span < 1000) return 1
  if (left <= span) return levels[Math.max(0, Math.ceil(left * 4 / span) - 1)]
  if (fadeIn && elapsed < span) return levels[Math.max(0, Math.floor(elapsed * 4 / span))]
  return 1
}

export const canFade = device => !!device?.id && Number.isInteger(device.volume)

export function createRestFade(spotify, warn) {
  let active = null, restoring = null

  // A slow or incomplete device read must never hold up the next song.
  async function read(id, valid) {
    let timer
    try {
      const list = await Promise.race([
        spotify.devices(valid),
        new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('Volume check timed out')), 500) })
      ])
      const device = list.find(d => d.id === id && d.active)
      return canFade(device) ? device.volume : null
    } finally { clearTimeout(timer) }
  }

  function target(f) {
    const { elapsed, left } = f.position()
    return restLevel(elapsed, left, f.fadeIn)
  }

  // Never carry a volume between devices or undo a manual volume change.
  // Re-sample the baseline at the start of the outgoing ramp.
  async function apply(f, level, valid) {
    if (!valid()) return
    const volume = await read(f.id, valid)
    if (!valid()) return
    if (volume === null) throw new Error('Device volume unavailable')
    if (f.last !== null && volume !== f.last && volume !== f.previous) {
      f.last = null
      f.disabled = true
      return
    }
    if (f.last === null) f.base = volume
    if (!f.base) { f.disabled = true; return }
    const value = Math.max(1, Math.round(f.base * level))
    if (value !== volume) {
      // Keep ownership until the write settles, including if a skip arrives.
      f.previous = volume
      f.last = value
      await spotify.setVolume(f.id, value, valid)
      // Cancellation may have occurred either side of dispatch. A later
      // readback can legitimately report either the old or the new level.
      if (!valid()) return
      f.previous = null
    }
    if (value === f.base) f.last = null
  }

  function tick() {
    const f = active
    if (!f || f.disabled || f.pending) return
    const valid = () => active === f && f.current()
    if (!valid()) return
    const level = target(f)
    if (level === f.level) return
    f.level = level
    if (level === 1 && f.last === null) return
    f.pending = apply(f, level, () => valid() && level === target(f))
      .catch(() => {
        if (!valid()) return
        f.disabled = true
        if (f.last !== null) end()
      })
      .finally(() => { f.pending = null })
    return f.pending
  }

  async function begin(device, position, current, fadeIn) {
    if (restoring) await restoring
    if (active) return
    if (!canFade(device) || !device.active || !current()) return
    active = { id: device.id, position, current, fadeIn, last: null, level: 1 }
    return tick()
  }

  function end(stopped) {
    const f = active
    active = null
    if (!f || (f.last === null && !f.pending)) return restoring
    // A queued write is cancelled by clearing active. A request already on
    // the wire may still land, so let it finish before reading back the level.
    const job = Promise.allSettled([f.pending, stopped]).then(async () => {
      if (f.last !== null) await apply(f, 1, () => restoring === job && spotify.connected)
    }).catch(() => warn(f.base)).finally(() => {
      if (restoring === job) restoring = null
    })
    restoring = job
    return job
  }

  return { begin, tick, end, get adjusting() { return active?.last != null } }
}
