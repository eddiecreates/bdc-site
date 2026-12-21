// Browser-only Spotify Connect client. The session clock never depends on this module.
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
  const reason = error?.reason
  const fail = message => failure(message, status, reason)
  if (status === 401) return fail('Spotify rejected access. Reconnect Spotify and try again.')
  if (reason === 'PREMIUM_REQUIRED' || /premium required/i.test(error?.message || '')) return fail('Spotify Premium is required for playback control.')
  if (path.startsWith('/playlists/') && [403, 404].includes(status)) {
    return fail('Spotify cannot open this playlist. Try one you own or collaborate on.')
  }
  if (path.startsWith('/me/player') && (status === 404 || reason === 'NO_ACTIVE_DEVICE')) {
    return fail('Open Spotify on the selected device, play a song and refresh the device list.')
  }
  if (reason === 'RESTRICTION_VIOLATED') return fail('Spotify blocked that action. Check playback on the selected device.')
  if (status === 403) return fail('Spotify denied access. Check your app permissions and Premium account.')
  if (status === 400) return fail('Spotify could not use this selection. Try a different track or playlist.')
  return fail('Spotify is unavailable (' + status + '). Try again in a moment.')
}

// Retries are limited to authentication rejections. Never replay an ambiguous write.
async function api(path, method = 'GET', body, current = () => true) {
  const version = generation
  let rejected
  for (;;) {
    if (retryAt > Date.now()) throw rateLimit()
    const bearer = await token(rejected)
    ensureSession(version)
    if (!current()) return null
    const headers = { Authorization: 'Bearer ' + bearer }
    if (body) headers['Content-Type'] = 'application/json'
    const { response, data } = await request(API + path, { method, headers, body: JSON.stringify(body) }, method === 'GET' ? 12000 : 5000)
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
async function devices() {
  const result = await api('/me/player/devices')
  return (result?.devices || []).filter(d => d?.id && !d.is_restricted)
    .map(d => ({ id: d.id, name: d.name || d.type || 'Spotify device', active: !!d.is_active }))
}
async function state() {
  const result = await api('/me/player')
  const song = track(result?.item)
  if (!song) return null
  return { playing: !!result.is_playing, track: song, deviceId: result.device?.id || '', progressSec: (result.progress_ms || 0) / 1000 }
}

// Send transport actions in order. Starting a new track invalidates queued actions
// from the previous interval, including its recovery attempt or token refresh retry.
function command(action, deviceId, body) {
  if (body) selection++
  const selected = selection
  const current = () => selected === selection
  const method = ['next', 'previous'].includes(action) ? 'POST' : 'PUT'
  const path = '/me/player/' + action + (deviceId ? '?device_id=' + encodeURIComponent(deviceId) : '')
  const send = () => api(path, method, body, current)
  const result = transport.then(async () => {
    if (!current()) return
    try {
      await send()
    } catch (error) {
      // An expired grant disconnects the account during the command. Surface
      // the login prompt even though the disconnected command is now stale.
      if (error.reason === 'invalid_grant') throw error
      if (!current()) return
      // A sleeping speaker may need a transfer. Never substitute another device.
      if (!deviceId || action !== 'play' || !(error.status === 404 || error.reason === 'NO_ACTIVE_DEVICE')) throw error
      const device = (await devices()).find(d => d.id === deviceId)
      if (!current()) return
      if (!device || device.active) throw error
      await api('/me/player', 'PUT', { device_ids: [deviceId], play: false }, current)
      if (!current()) return
      await new Promise(resolve => setTimeout(resolve, 400))
      if (current()) await send()
    }
  })
  transport = result.catch(() => {})
  return result
}

async function play(song, deviceId, offsetSec = 0, following = []) {
  if (!validTrack(song?.uri)) throw new Error('Choose a playable Spotify track.')
  const uris = [song.uri, ...following.map(t => t?.uri).filter(validTrack).slice(0, 99)]
  const max = song.sec > 0 ? Math.round(song.sec * 1000) - 1 : Number.MAX_SAFE_INTEGER
  const position_ms = Math.max(0, Math.min(max, Math.round((Number(offsetSec) || 0) * 1000)))
  return command('play', deviceId, { uris, position_ms })
}

export const spotify = {
  get clientId() { return account.id },
  get connected() { return !!account.refresh },
  get redirect() { return redirect() },
  login, callback, disconnect: () => disconnect(), forgetClient: () => disconnect(true),
  playlists, tracks, devices, state, play,
  pause: device => command('pause', device),
  resume: device => command('play', device),
  next: device => command('next', device),
  previous: device => command('previous', device)
}
