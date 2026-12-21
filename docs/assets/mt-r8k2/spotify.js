// Browser-only Spotify Connect client. Every write targets a specific Connect ID.
const API = 'https://api.spotify.com/v1'
const ACCOUNTS = 'https://accounts.spotify.com'
const SCOPES = 'playlist-read-private playlist-read-collaborative user-read-playback-state user-modify-playback-state'
const ACCOUNT = 'matTimer.spotify.account'
const LOGIN = 'matTimer.spotify.login'
const validClient = id => typeof id === 'string' && /^[a-f\d]{32}$/i.test(id)
const validTrack = uri => typeof uri === 'string' && /^spotify:track:[a-zA-Z0-9]+$/.test(uri)
const redirect = () => new URL('./', location.href).href

function read(key) {
  try {
    return JSON.parse((key === LOGIN ? sessionStorage : localStorage).getItem(key))
  } catch { return null }
}
function save(key, data) {
  try {
    const storage = key === LOGIN ? sessionStorage : localStorage
    if (data) storage.setItem(key, JSON.stringify(data))
    else storage.removeItem(key)
  } catch {
    throw new Error('Allow this site to store data in your browser, then connect Spotify again.')
  }
}
function savedAccount() {
  const data = read(ACCOUNT)
  return validClient(data?.id) ? { id: data.id, refresh: typeof data.refresh === 'string' ? data.refresh : '' } : { id: '', refresh: '' }
}

function initialAccount() {
  // V1 kept its access token, refresh token and client ID in two JSON entries.
  // A saved empty account is intentional and must never re-import a stale grant.
  if (read(ACCOUNT) !== null) return savedAccount()
  const id = read('mt_cid')
  if (!validClient(id)) return savedAccount()
  const old = read('mt_tok')?.refresh
  const refresh = typeof old === 'string' ? old.trim() : ''
  try {
    save(ACCOUNT, { id, refresh })
    const stored = savedAccount()
    if (stored.id === id && stored.refresh === refresh) {
      save('mt_tok', null)
      save('mt_pkce', null)
      save('mt_cid', null)
    }
  } catch {
    // A blocked or full store should not stop a class or destroy the V1 grant.
  }
  return savedAccount()
}

// Remember only the grant and the public client ID. Access tokens stay in memory.
let account = initialAccount()
let access = '', expires = 0, refreshing = null, generation = 0, retryAt = 0
let transport = Promise.resolve(), selection = 0
function switchAccount(next) {
  generation++
  selection++
  account = next
  access = ''
  expires = retryAt = 0
  refreshing = null
}
globalThis.addEventListener?.('storage', e => {
  if (e.key === ACCOUNT || e.key === null) switchAccount(savedAccount())
})

function disconnect(forget = false) {
  switchAccount({ id: forget ? '' : account.id, refresh: '' })
  save(ACCOUNT, { id: account.id })
  save(LOGIN, null)
}

function ensureSession(version) {
  if (version !== generation) throw new Error('The Spotify connection changed. Try again.')
}
function failure(message, status, reason) {
  return Object.assign(new Error(message), { status, reason })
}
function rateLimit() {
  const seconds = Math.max(1, Math.ceil((retryAt - Date.now()) / 1000))
  return failure('Spotify is busy. Try again in ' + seconds + ' seconds.', 429, 'RATE_LIMIT')
}

async function request(url, options, timeout) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeout)
  try {
    const response = await fetch(url, {
      ...options, signal: controller.signal, credentials: 'omit', redirect: 'error',
      referrerPolicy: 'no-referrer', cache: 'no-store'
    })
    const data = [202, 204].includes(response.status) ? null : await response.json().catch(() => null)
    return { response, data }
  } catch {
    throw new Error(controller.signal.aborted
      ? 'Spotify took too long to respond. Check the connection and try again.'
      : 'Cannot reach Spotify. Check the internet connection and try again.')
  } finally { clearTimeout(timer) }
}

async function exchange(params) {
  const version = generation
  const { response, data } = await request(ACCOUNTS + '/api/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ ...params, client_id: account.id })
  }, 10000)
  ensureSession(version)
  if (data?.error === 'invalid_grant') {
    disconnect()
    throw failure('Spotify access has expired. Connect Spotify again.', response.status, 'invalid_grant')
  }
  if (data?.error === 'invalid_client') throw new Error('Check the Client ID in your Spotify developer dashboard.')
  // Preserve the grant across temporary network and service errors.
  if (!response.ok || !data?.access_token || !(data.refresh_token || account.refresh)) {
    throw new Error('Spotify could not complete sign-in. Try again in a moment.')
  }
  const next = { id: account.id, refresh: data.refresh_token || account.refresh }
  if (next.refresh !== account.refresh) save(ACCOUNT, next)
  account = next
  access = data.access_token
  expires = Date.now() + Math.max(1, Number(data.expires_in || 3600) - 60) * 1000
  return access
}

function token(rejected) {
  if (!account.refresh) throw new Error('Connect Spotify to use music.')
  if (access && access !== rejected && Date.now() < expires) return access
  if (!refreshing) {
    const version = generation
    refreshing = exchange({ grant_type: 'refresh_token', refresh_token: account.refresh })
      .finally(() => { if (version === generation) refreshing = null })
  }
  return refreshing
}

const encode = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
async function login(clientId = account.id) {
  const id = clientId.trim()
  if (!validClient(id)) throw new Error('Enter the 32-character Client ID from your Spotify app.')
  if (!globalThis.crypto?.subtle) throw new Error('Open Mat Timer over HTTPS to connect Spotify.')
  const verifier = encode(crypto.getRandomValues(new Uint8Array(48)))
  const state = encode(crypto.getRandomValues(new Uint8Array(24)))
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))
  const uri = redirect()
  switchAccount({ id, refresh: '' })
  save(ACCOUNT, { id })
  save(LOGIN, { id, uri, state, verifier, created: Date.now() })
  const params = new URLSearchParams({
    response_type: 'code', client_id: id, scope: SCOPES, redirect_uri: uri,
    code_challenge_method: 'S256', code_challenge: encode(new Uint8Array(digest)), state
  })
  location.assign(ACCOUNTS + '/authorize?' + params)
}

async function callback() {
  const url = new URL(location.href)
  const code = url.searchParams.get('code'), state = url.searchParams.get('state')
  const error = url.searchParams.get('error')
  if (!code && !error) return false
  for (const key of ['code', 'state', 'error', 'error_description']) url.searchParams.delete(key)
  history.replaceState(history.state, '', url.href)
  const pending = read(LOGIN)
  if (!state || pending?.state !== state || pending.id !== account.id || pending.uri !== redirect() ||
      !(Date.now() - pending.created < 15 * 60 * 1000)) {
    throw new Error('Start Spotify sign-in again and return in the same browser tab.')
  }
  save(LOGIN, null)
  if (error) throw new Error(error === 'access_denied' ? 'Spotify sign-in was cancelled.' : 'Spotify sign-in failed. Check the app settings and retry.')
  await exchange({ grant_type: 'authorization_code', code, code_verifier: pending.verifier, redirect_uri: pending.uri })
  return true
}

function apiError(status, path, error) {
  const reason = /premium required/i.test(error?.message || '') ? 'PREMIUM_REQUIRED' : error?.reason
  const fail = message => failure(message, status, reason)
  if (status === 401) return fail('Spotify rejected access. Reconnect Spotify and try again.')
  if (reason === 'PREMIUM_REQUIRED') return fail('Spotify Premium is required for playback control.')
  if (path.startsWith('/playlists/') && [403, 404].includes(status)) {
    return fail('Spotify cannot open this playlist. Try one you own or collaborate on.')
  }
  if (path.startsWith('/me/player') && (status === 404 || reason === 'NO_ACTIVE_DEVICE')) {
    return fail('Open Spotify on the selected device, play a song, then return and retry.')
  }
  if (reason === 'RESTRICTION_VIOLATED') return fail('Spotify blocked that action. Check playback on the selected device.')
  if (status === 403) return fail('Spotify denied access. Check your app permissions and Premium account.')
  if (status === 400) return fail('Spotify could not use this selection. Try a different track or playlist.')
  return fail('Spotify is unavailable (' + status + '). Try again in a moment.')
}

// Retries are limited to authentication rejections. Never replay an ambiguous write.
async function api(path, method = 'GET', body, current = () => true, timeout = method === 'GET' ? 12000 : 5000) {
  const version = generation
  let rejected
  for (;;) {
    if (retryAt > Date.now()) throw rateLimit()
    const bearer = await token(rejected)
    ensureSession(version)
    if (!current()) return null
    const headers = { Authorization: 'Bearer ' + bearer }
    if (body) headers['Content-Type'] = 'application/json'
    const { response, data } = await request(API + path, { method, headers, body: JSON.stringify(body) }, timeout)
    ensureSession(version)
    if (!current()) return null
    if (response.ok) return data
    if (response.status === 401 && !rejected) { rejected = bearer; continue }
    if (response.status === 429) {
      retryAt = Date.now() + (Number(response.headers.get('Retry-After')) || 10) * 1000
      throw rateLimit()
    }
    throw apiError(response.status, path, data?.error)
  }
}

async function pages(path, limit, map) {
  const result = []
  let offset = 0
  for (;;) {
    const page = await api(path + '?limit=' + limit + '&offset=' + offset)
    if (!Array.isArray(page?.items)) throw new Error('Spotify could not load the playlist. Refresh and try again.')
    for (const item of page.items) {
      const mapped = item && map(item)
      if (mapped) result.push(mapped)
    }
    if (!page.next || !page.items.length || (Number.isFinite(page.total) && offset + page.items.length >= page.total)) return result
    // Build every page URL ourselves to keep bearer credentials on the API origin.
    offset += page.items.length
  }
}

function picture(images) {
  return images?.find(img => img?.url?.startsWith('https://'))?.url
}
function track(t) {
  if (!validTrack(t?.uri) || t.is_local || t.is_playable === false || t.restrictions?.reason ||
      !Number.isFinite(t.duration_ms) || t.duration_ms <= 0) return null
  return {
    id: t.id || t.uri.slice(14), uri: t.uri, name: t.name || 'Untitled',
    artist: (t.artists || []).map(a => a?.name).filter(Boolean).join(', '),
    sec: t.duration_ms / 1000, image: picture(t.album?.images)
  }
}
function playlists() {
  return pages('/me/playlists', 50, p => p.id && { id: p.id, name: p.name || 'Untitled', image: picture(p.images) })
}
async function tracks(id) {
  if (!id) return []
  if (!/^[a-zA-Z0-9]+$/.test(id)) throw new Error('Choose a Spotify playlist from your library.')
  return pages('/playlists/' + id + '/items', 100, row => !row.is_local && track(row.item || row.track))
}
const validVolume = value => Number.isInteger(value) && value >= 0 && value <= 100
function describeDevice(d) {
  if (!d?.id || d.is_restricted) return null
  return { id: d.id, name: d.name || d.type || 'Spotify device', active: !!d.is_active,
    ...(d.type ? { type: d.type } : {}),
    ...(d.supports_volume === true && validVolume(d.volume_percent) ? { volume: d.volume_percent } : {}) }
}
async function devices(current) {
  const result = await api('/me/player/devices', 'GET', undefined, current)
  return (result?.devices || []).map(describeDevice).filter(Boolean)
}
async function state(current) {
  let result
  try { result = await api('/me/player', 'GET', undefined, current) }
  catch (error) {
    // A missing status snapshot does not establish that a Play request failed.
    if (error.status === 404 || error.reason === 'NO_ACTIVE_DEVICE') return null
    throw error
  }
  const song = track(result?.item)
  if (!song) return null
  return { playing: !!result.is_playing, track: song, originalUri: result.item.linked_from?.uri,
    device: describeDevice(result.device), deviceId: result.device?.id || '', progressSec: (result.progress_ms || 0) / 1000 }
}

// On mobile, the Connect list can briefly omit the player that is still
// reporting playback. Only supplement it with the exact known, active ID.
async function discover(id, current, withPlayback = false) {
  const list = await devices(current)
  if (!current() || !id || (!withPlayback && list.some(d => d.id === id))) return { list }
  const playback = await state(current)
  const d = playback?.device
  if (playback?.playing && d?.id === id && d.active && !list.some(item => item.id === id)) list.push(d)
  return { list, playback }
}

export const isPhone = device => /^smartphone$/i.test(device?.type)

// Connect identifies the device type, but cannot say which phone is running
// this browser. Require a choice if there is more than one possible match.
export function choosePhone(available, saved) {
  const phones = available.filter(isPhone)
  const known = phones.find(d => d.id === saved?.id)
  if (known) return known
  const matches = saved ? phones.filter(d => d.name === saved.name) : phones
  return matches.length === 1 ? matches[0] : null
}

function enqueue(task) {
  const result = transport.then(task)
  transport = result.catch(() => {})
  return result
}
const wait = ms => new Promise(resolve => setTimeout(resolve, ms))
const transfer = (id, current) => api('/me/player', 'PUT', { device_ids: [id], play: false }, current)
const missingDevice = () => new Error('Choose a device under Play on first.')

// Fade steps expire quickly and must never hold up Play or Pause in the transport queue.
async function setVolume(deviceId, percent, current = () => true) {
  if (typeof deviceId !== 'string' || !deviceId.trim()) throw missingDevice()
  if (!validVolume(percent)) throw new Error('Choose a whole-number volume from 0 to 100.')
  if (!current()) return null
  const path = '/me/player/volume?volume_percent=' + percent + '&device_id=' + encodeURIComponent(deviceId)
  return api(path, 'PUT', undefined, current, 900)
}

// A transfer response only acknowledges the request. Do not start the clock
// until Connect actually reports this exact device as active.
async function activate(deviceId) {
  if (typeof deviceId !== 'string' || !deviceId.trim()) throw missingDevice()
  const selected = ++selection
  const current = () => selected === selection
  return enqueue(() => transferAndConfirm(deviceId, current))
}

async function transferAndConfirm(deviceId, current) {
  if (current()) await transfer(deviceId, current)
  for (const delay of [300, 500, 900]) {
    if (!current()) break
    await wait(delay)
    if (!current()) break
    const list = await devices(current)
    if (list.some(d => d.id === deviceId && d.active)) return list
  }
  throw new Error('Spotify hasn’t confirmed this device. Play a song on it in Spotify, then try again.')
}

export function matchesPlayback(data, id, uri) {
  return !!(data?.playing && data.device && data.deviceId === id &&
    (!uri || data.track.uri === uri || data.originalUri === uri))
}

async function confirmPlayback(id, song, current) {
  for (const delay of [0, 350, 800, 1200]) {
    if (delay) await wait(delay)
    if (!current()) return null
    const data = await state(current)
    if (!current()) return null
    if (matchesPlayback(data, id, song.uri)) return data
  }
  throw new Error('Spotify hasn’t confirmed the first song on the selected device. Check Spotify, then retry.')
}

// Send transport actions in order. Starting a new track invalidates queued actions
// from the previous interval, including its recovery attempt or token refresh retry.
async function command(action, deviceId, body, reselect) {
  if (typeof deviceId !== 'string' || !deviceId.trim()) throw missingDevice()
  if (body) selection++
  const selected = selection
  const current = () => selected === selection
  const method = ['next', 'previous'].includes(action) ? 'POST' : 'PUT'
  const send = (payload, id = deviceId) =>
    api('/me/player/' + action + '?device_id=' + encodeURIComponent(id), method, payload, current)
  return enqueue(async () => {
    if (!current()) return
    try {
      await send(body)
    } catch (error) {
      // An expired grant disconnects the account during the command. Surface
      // the login prompt even though the disconnected command is now stale.
      if (error.reason === 'invalid_grant') throw error
      if (!current()) return
      if (action !== 'play' || error.reason === 'PREMIUM_REQUIRED') throw error
      // Retry only a definite rejection. An invalid queue tail or seek should
      // not prevent the opening track from playing as it did in the preview.
      if (error.status === 400 || error.reason === 'RESTRICTION_VIOLATED') {
        if (!body || (body.uris.length === 1 && !body.position_ms)) throw error
        return send({ uris: [body.uris[0]], position_ms: 0 })
      }
      if (error.status !== 404 && error.reason !== 'NO_ACTIVE_DEVICE') throw error
      // Let Connect settle, then resolve the original selection again. Never
      // issue an untargeted write, even if another device is currently active.
      await wait(250)
      if (!current()) return
      const { list, playback } = await discover(deviceId, current, true)
      if (!current()) return
      const device = reselect ? reselect(list) : list.find(d => d.id === deviceId)
      if (!device) throw error
      if (matchesPlayback(playback, device.id, body?.uris[0]) &&
          (!body || Math.abs(playback.progressSec - body.position_ms / 1000) < 3)) return
      if (!device.active) {
        const confirmed = await transferAndConfirm(device.id, current)
        if (!current()) return
        if (reselect && reselect(confirmed)?.id !== device.id) throw error
      }
      // A queue can be rejected even when its opening song plays in a sound check.
      if (current()) await send(body && { ...body, uris: body.uris.slice(0, 1) }, device.id)
    }
  })
}

async function play(song, deviceId, offsetSec = 0, following = [], reselect) {
  if (!validTrack(song?.uri)) throw new Error('Choose a playable Spotify track.')
  const uris = [song.uri, ...following.map(t => t?.uri).filter(validTrack).slice(0, 99)]
  const max = song.sec > 0 ? Math.round(song.sec * 1000) - 1 : Number.MAX_SAFE_INTEGER
  const position_ms = Math.max(0, Math.min(max, Math.round((Number(offsetSec) || 0) * 1000)))
  return command('play', deviceId, { uris, position_ms }, reselect)
}

export const spotify = {
  get clientId() { return account.id },
  get connected() { return !!account.refresh },
  get redirect() { return redirect() },
  login, callback, disconnect: () => disconnect(), forgetClient: () => disconnect(true),
  playlists, tracks, devices, discover, state, play, activate, confirmPlayback, setVolume,
  cancelPending() { selection++ },
  pause: device => command('pause', device),
  resume: (device, reselect) => command('play', device, undefined, reselect),
  next: device => command('next', device),
  previous: device => command('previous', device)
}
