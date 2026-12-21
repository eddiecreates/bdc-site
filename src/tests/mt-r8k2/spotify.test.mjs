import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'

// All Spotify traffic is intercepted in process. No account or audio device is used.
const id = '0123456789abcdef0123456789abcdef'
const base = 'https://mat.test/session/'
const sample = { uri: 'spotify:track:abc', name: 'First song', duration_ms: 239842,
  artists: [{ name: 'One' }, { name: 'Two' }], album: { images: [{ url: 'https://i.scdn.co/image/1' }] } }
const grant = { access_token: 'test-access', refresh_token: 'test-refresh', expires_in: 3600 }
const reply = (data, status = 200, headers) => status === 204
  ? new Response(null, { status }) : Response.json(data, { status, headers })
const storage = () => {
  const values = new Map()
  return { getItem: key => values.get(key) ?? null, setItem: (key,v) => values.set(key,v), removeItem: key => values.delete(key),
    serialised: () => JSON.stringify([...values.values()]) }
}
let instance = 0
const load = async () => (await import('../../app/assets/mt-r8k2/spotify.js?test=' + ++instance)).spotify
async function setup(connected = true) {
  const calls = []
  const queue = []
  const location = { href: base + 'index.html?initial=true#setup', assign(value) { this.destination = new URL(value) } }
  const history = { state: null, replaceState(_, __, href) { location.href = href } }
  const sessionStorage = storage(), localStorage = storage()
  Object.assign(globalThis, { location, history, sessionStorage, localStorage,
    async fetch(url, init) {
      const req = { url: new URL(url), ...init }
      calls.push(req)
      const mock = queue.shift()
      if (!mock) throw new Error('Unexpected HTTP call')
      return typeof mock === 'function' ? mock(req) : mock
    }
  })
  const s = await load()
  const complete = async () => {
    const state = location.destination.searchParams.get('state')
    location.href = base + '?code=test-code&state=' + state + '&keep=1#setup'
    queue.push(reply(grant))
    return s.callback()
  }
  if (connected) {
    await s.login(id)
    await complete()
    calls.length = 0
  }
  return { s, calls, queue, complete, sessionStorage, localStorage }
}

test('PKCE binds sign-in to this tab and exact callback, cleans the URL and persists only the grant', async () => {
  const { s, calls, complete, sessionStorage, localStorage } = await setup(false)
  assert.equal(s.redirect, base)
  assert.equal(await s.callback(), false)
  await assert.rejects(s.login('invalid'), /Client ID/)
  await s.login('  ' + id + '  ')
  const { origin, pathname, searchParams } = location.destination
  assert.equal(origin + pathname, 'https://accounts.spotify.com/authorize')
  assert.equal(searchParams.get('redirect_uri'), base)
  assert.equal(searchParams.get('code_challenge_method'), 'S256')
  assert.ok(searchParams.get('state').length >= 22)
  assert.equal(await complete(), true)
  assert.equal(location.href, base + '?keep=1#setup')
  assert.equal(calls[0].url.href, 'https://accounts.spotify.com/api/token')
  const fields = calls[0].body
  assert.equal(fields.get('client_id'), id)
  assert.equal(fields.get('redirect_uri'), base)
  assert.equal(fields.get('grant_type'), 'authorization_code')
  assert.equal(fields.get('code'), 'test-code')
  assert.equal(searchParams.get('code_challenge'), createHash('sha256').update(fields.get('code_verifier')).digest('base64url'))
  assert.equal(fields.has('client_secret'), false)
  assert.equal(sessionStorage.serialised(), '[]')
  assert.ok(!localStorage.serialised().includes('test-access'))
  assert.ok(localStorage.serialised().includes('test-refresh'))
  assert.equal(s.connected, true)
  const reopened = await load()
  assert.equal(reopened.connected, true)
  reopened.disconnect()
  assert.equal(reopened.connected, false)
  assert.equal(reopened.clientId, id)
  assert.ok(!localStorage.serialised().includes('test-refresh'))
  reopened.forgetClient()
  assert.equal(reopened.clientId, '')
  await assert.rejects(complete(), /same browser tab/)
})

test('mismatched state, rejection and denied browser storage cannot grant access', async () => {
  const { s, calls, localStorage } = await setup(false)
  await s.login(id)
  location.href = base + '?code=never-send&state=wrong'
  await assert.rejects(s.callback(), /same browser tab/)
  assert.equal(location.href, base)
  location.href = base + '?error=access_denied&state=' + location.destination.searchParams.get('state')
  await assert.rejects(s.callback(), /cancelled/)
  assert.equal(location.href, base)
  assert.equal(calls.length, 0)
  assert.equal(s.connected, false)
  localStorage.setItem = () => { throw new Error('Storage blocked') }
  await assert.rejects(s.login(id), /store data/)
})

test('paginated reads stay on the Spotify origin, skip unavailable tracks and preserve fractional duration', async () => {
  const { s, calls, queue } = await setup()
  queue.push(reply({ items: [null, { id: 'abc', name: 'BJJ - Rolls' }], next: 'https://other.test/path' }),
    reply({ items: [{ id: 'def', name: 'Rest' }], next: null }))
  assert.deepEqual((await s.playlists()).map(p => p.name), ['BJJ - Rolls', 'Rest'])
  assert.equal(calls[0].url.pathname, '/v1/me/playlists')
  assert.equal(calls[0].url.searchParams.get('limit'), '50')
  assert.equal(calls[1].url.searchParams.get('offset'), '2')
  queue.push(reply({ items: [null, { item: null }, { item: sample }, { item: { ...sample, is_playable: false } },
    { item: { ...sample, is_local: true } }, { item: sample, is_local: true }, { item: { ...sample, uri: 'spotify:episode:def' } },
    { item: { ...sample, restrictions: { reason: 'market' } } }], next: 'https://api.spotify.com/v1/playlists/abc/items?offset=8' }),
    reply({ items: [{ track: { ...sample, uri: 'spotify:track:def' } }] }))
  const tracks = await s.tracks('abc')
  assert.equal(calls[2].url.pathname, '/v1/playlists/abc/items')
  assert.equal(calls[2].url.searchParams.get('limit'), '100')
  assert.deepEqual(tracks.map(t => t.id), ['abc', 'def'])
  assert.equal(tracks[0].sec, 239.842)
  assert.equal(tracks[0].artist, 'One, Two')
  assert.equal(tracks[0].image, sample.album.images[0].url)
  for (const call of calls) {
    assert.equal(call.url.origin, 'https://api.spotify.com')
    assert.equal(call.headers.Authorization, 'Bearer test-access')
  }
  await assert.rejects(s.tracks('../me'), /playlist/)
  queue.push(reply({ error: {} }, 404))
  await assert.rejects(s.tracks('abc'), /own or collaborate/)
})

test('filters restricted devices and reports actual current track, progress and player state', async () => {
  const { s, queue } = await setup()
  queue.push(reply({ devices: [{ id: null }, { id: 'TV', is_restricted: true }, { id: 'gym', name: 'Gym', is_active: true }] }),
    reply(null, 204), reply({ item: sample, device: { id: 'gym' }, is_playing: false, progress_ms: 15350 }))
  assert.deepEqual(await s.devices(), [{ id: 'gym', name: 'Gym', active: true }])
  assert.equal(await s.state(), null)
  const state = await s.state()
  assert.equal(state.track.name, sample.name)
  assert.equal(state.deviceId, 'gym')
  assert.equal(state.progressSec, 15.35)
  assert.equal(state.playing, false)
})

test('playback commands target the requested phone and preserve order', async () => {
  const { s, calls, queue } = await setup()
  for (let n = 0; n < 5; n++) queue.push(reply(null, 204))
  const phone = 'phone 1&2'
  await Promise.all([s.play(sample, phone, 12.35, [{ uri: 'spotify:track:xyz' }]),
    s.pause(phone), s.resume(phone), s.previous(phone), s.next(phone)])
  assert.deepEqual(calls.map(req => [req.method, req.url.pathname.split('/').pop()]), [
    ['PUT', 'play'], ['PUT', 'pause'], ['PUT', 'play'], ['POST', 'previous'], ['POST', 'next']])
  assert.deepEqual(JSON.parse(calls[0].body), { uris: ['spotify:track:abc', 'spotify:track:xyz'], position_ms: 12350 })
  for (const req of calls) assert.equal(req.url.searchParams.get('device_id'), phone)
  for (const req of calls.slice(1)) assert.equal(req.body, undefined)
})

test('every transport action rejects a missing or blank device ID before making an API request', async () => {
  const { s, calls } = await setup()
  for (const target of [undefined, '', '   ']) {
    await assert.rejects(async () => s.play(sample, target))
    for (const key of ['pause', 'resume', 'next', 'previous', 'activate']) {
      await assert.rejects(async () => s[key](target))
    }
    assert.equal(calls.length, 0, 'Unexpected API calls for device ID ' + JSON.stringify(target))
  }
})

test('a new interval supersedes queued playback actions from an earlier one', async () => {
  const { s, calls, queue } = await setup()
  queue.push(reply(null, 204))
  await Promise.all([s.play(sample, 'phone'), s.previous('phone'), s.pause('phone'), s.play({ uri: 'spotify:track:next' }, 'phone')])
  assert.equal(calls.length, 1)
  assert.equal(calls[0].url.searchParams.get('device_id'), 'phone')
  assert.deepEqual(JSON.parse(calls[0].body).uris, ['spotify:track:next'])
})

test('unavailable device never silently falls back to the active speaker', async () => {
  const { s, calls, queue } = await setup()
  queue.push(noActiveDevice(), reply({ devices: [{ id: 'other', is_active: true }] }),
    playback({ device: { id: 'other', type: 'Speaker', is_active: true } }))
  await assert.rejects(s.play(sample, 'missing'), /selected device/)
  assert.deepEqual(routes(calls), ['PUT /play', 'GET /devices', 'GET /'])
  assert.equal(calls[0].url.searchParams.get('device_id'), 'missing')
  queue.push(reply({ error: { reason: 'PREMIUM_REQUIRED' } }, 403))
  await assert.rejects(s.play(sample, 'missing'), /Premium/)
  assert.equal(calls.length, 4)
})

test('a sleeping selected speaker is transferred once then started on that speaker', async () => {
  const { s, calls, queue } = await setup()
  queue.push(noActiveDevice(),
    reply({ devices: [{ id: 'gym', is_active: false }, { id: 'other', is_active: true }] }),
    reply(null, 204), reply(null, 204), reply({ devices: [{ id: 'gym', is_active: true }] }), reply(null, 204))
  await s.play(sample, 'gym')
  assert.deepEqual(routes(calls), ['PUT /play', 'GET /devices', 'GET /', 'PUT /', 'GET /devices', 'PUT /play'])
  assert.deepEqual(JSON.parse(calls[3].body), { device_ids: ['gym'], play: false })
  assert.equal(calls[5].url.searchParams.get('device_id'), 'gym')
})

test('simultaneous authentication rejections share one refresh and reuse a non-rotating token', async () => {
  const { s, calls, queue, localStorage } = await setup()
  queue.push(reply({}, 401), reply({}, 401), reply({ access_token: 'fresh', expires_in: 3600 }),
    reply({ items: [], devices: [] }), reply({ items: [], devices: [] }))
  await Promise.all([s.devices(), s.playlists()])
  assert.equal(calls.length, 5)
  assert.equal(calls[2].body.get('grant_type'), 'refresh_token')
  assert.equal(calls[2].body.get('refresh_token'), 'test-refresh')
  assert.equal(calls[2].body.get('client_id'), id)
  assert.equal(calls[3].headers.Authorization, 'Bearer fresh')
  assert.equal(calls[4].headers.Authorization, 'Bearer fresh')
  assert.ok(localStorage.serialised().includes('test-refresh'))
})

test('transient failures preserve access, explicit revocation clears it', async () => {
  const { queue } = await setup()
  const s = await load()
  queue.push(reply({}, 503), reply({ error: 'invalid_grant' }, 400))
  await assert.rejects(s.devices(), /moment/)
  assert.equal(s.connected, true)
  await assert.rejects(s.devices(), /expired/)
  assert.equal(s.connected, false)
  assert.equal(s.clientId, id)
})

test('disconnect during token refresh cannot restore a grant or start playback', async () => {
  const { calls, queue, localStorage } = await setup()
  const s = await load()
  queue.push(() => { s.disconnect(); return reply(grant) })
  await s.play(sample, 'phone')
  assert.equal(calls.length, 1)
  assert.equal(s.connected, false)
  assert.ok(!localStorage.serialised().includes('test-refresh'))
})

test('expired grants discovered at round start prompt reconnect without starting playback', async () => {
  const { calls, queue } = await setup()
  const s = await load()
  queue.push(reply({ error: 'invalid_grant' }, 400))
  await assert.rejects(s.play(sample, 'phone'), /expired/)
  assert.equal(calls.length, 1)
  assert.equal(s.connected, false)
})

test('rate limited writes stop immediately and respect the retry window', async () => {
  const { s, calls, queue } = await setup()
  queue.push(reply({}, 429, { 'Retry-After': '30' }))
  await assert.rejects(s.next('phone'), /30 seconds/)
  await assert.rejects(s.previous('phone'), /30 seconds/)
  assert.equal(calls.length, 1)
})

test('V1 migration saves only the public ID and refresh grant before removing the original', async () => {
  const { calls, queue, localStorage: store } = await setup(false)
  const legacy = JSON.stringify({ refresh: 'old-refresh', access: 'old-access', exp: Date.now() + 10000 })
  store.setItem('mt_cid', JSON.stringify(id))
  store.setItem('mt_tok', legacy)
  const migrated = await load()
  assert.equal(migrated.clientId, id)
  assert.equal(migrated.connected, true)
  assert.equal(store.getItem('mt_tok'), null)
  assert.ok(!store.serialised().includes('old-access'))
  assert.equal(calls.length, 0)
  queue.push(reply(grant), reply({ items: [] }))
  await migrated.playlists()
  assert.equal(calls[0].body.get('refresh_token'), 'old-refresh')
  assert.equal(calls[1].headers.Authorization, 'Bearer test-access')
  assert.ok(!store.serialised().includes('old-refresh'))
  migrated.disconnect()
  // Even if another old tab restores its storage keys, disconnect still wins.
  store.setItem('mt_cid', JSON.stringify(id))
  store.setItem('mt_tok', legacy)
  const disconnected = await load()
  assert.equal(disconnected.connected, false)
  assert.equal(disconnected.clientId, id)
  disconnected.forgetClient()
  const forgotten = await load()
  assert.equal(forgotten.connected, false)
  assert.equal(forgotten.clientId, '')
})

test('invalid V1 Client IDs and failed storage writes leave the original grant untouched', async () => {
  const { localStorage: store } = await setup(false)
  const legacy = JSON.stringify({ refresh: 'old-refresh' })
  store.setItem('mt_cid', JSON.stringify('malformed'))
  store.setItem('mt_tok', legacy)
  assert.equal((await load()).connected, false)
  assert.equal(store.getItem('mt_tok'), legacy)
  store.setItem('mt_cid', JSON.stringify(id))
  const write = store.setItem
  store.setItem = () => { throw new Error('No space') }
  assert.equal((await load()).connected, false)
  assert.equal(store.getItem('mt_tok'), legacy)
  assert.equal(store.getItem('mt_cid'), JSON.stringify(id))
  store.setItem = write
  assert.equal((await load()).connected, true)
  assert.equal(store.getItem('mt_tok'), null)
})

const following = { uri: 'spotify:track:next' }
const noActiveDevice = () => reply({ error: { reason: 'NO_ACTIVE_DEVICE' } }, 404)
const playback = (overrides = {}) => reply({
  item: sample, device: { id: 'phone', name: 'My phone', type: 'Smartphone', is_active: true },
  is_playing: true, progress_ms: 750, ...overrides
})
const routes = calls => calls.map(({ method, url }) => {
  assert.ok(url.pathname.startsWith('/v1/me/player'))
  return method + ' ' + (url.pathname.slice('/v1/me/player'.length) || '/')
})
async function pausedPhone() {
  const client = await setup()
  const { s, calls, queue } = client
  queue.push(reply(null, 204), reply({
    item: sample, device: { id: 'phone', name: 'My phone', is_active: true },
    is_playing: true, progress_ms: 5000
  }), reply(null, 204))
  await s.play(sample, 'phone')
  const { deviceId } = await s.state()
  assert.equal(deviceId, 'phone')
  await s.pause(deviceId)
  assert.equal(calls[0].url.searchParams.get('device_id'), deviceId)
  assert.equal(calls[2].url.searchParams.get('device_id'), deviceId)
  calls.length = 0
  return { ...client, deviceId }
}

test('targeted playback recovers only the previously confirmed phone after a test and pause', async () => {
  const { s, calls, queue, deviceId } = await pausedPhone()
  queue.push(noActiveDevice(), reply({ devices: [
    { id: 'other', is_active: false }, { id: 'phone', is_active: false }
  ] }), playback({ is_playing: false }), reply(null, 204), deviceList(false), deviceList(true), reply(null, 204))
  await s.play(sample, deviceId)
  assert.deepEqual(routes(calls), [
    'PUT /play', 'GET /devices', 'GET /', 'PUT /', 'GET /devices', 'GET /devices', 'PUT /play'
  ])
  assert.equal(calls[0].url.searchParams.get('device_id'), deviceId)
  assert.deepEqual(JSON.parse(calls[3].body), { device_ids: ['phone'], play: false })
  assert.equal(calls[6].url.searchParams.get('device_id'), 'phone')
  assert.deepEqual(JSON.parse(calls[6].body).uris, [sample.uri])
})

test('targeted playback does not transfer to another speaker when the confirmed phone disappears', async () => {
  const { s, calls, queue, deviceId } = await pausedPhone()
  queue.push(noActiveDevice(), reply({ devices: [{ id: 'other', is_active: false }] }), noActiveDevice())
  await assert.rejects(s.play(sample, deviceId), /selected device/)
  assert.equal(calls[0].url.searchParams.get('device_id'), deviceId)
  assert.deepEqual(routes(calls), ['PUT /play', 'GET /devices', 'GET /'])
})

for (const [status, error] of [[400, { message: 'Invalid request' }], [403, { reason: 'RESTRICTION_VIOLATED' }]]) {
  test('a rejected queue (' + status + ') retries the same track alone at zero on the selected device', async () => {
    const { s, calls, queue } = await setup()
    queue.push(reply({ error }, status), reply(null, 204))
    await s.play(sample, 'phone', 3.2, [following])
    assert.equal(calls.length, 2)
    for (const c of calls) {
      assert.equal(c.method, 'PUT')
      assert.equal(c.url.pathname, '/v1/me/player/play')
      assert.equal(c.url.searchParams.get('device_id'), 'phone')
    }
    assert.deepEqual(JSON.parse(calls[0].body), { uris: [sample.uri, following.uri], position_ms: 3200 })
    assert.deepEqual(JSON.parse(calls[1].body), { uris: [sample.uri], position_ms: 0 })
  })
}

test('a rejected single-track fallback ends recovery after exactly one retry', async () => {
  const { s, calls, queue } = await setup()
  queue.push(reply({}, 400), reply({}, 400))
  await assert.rejects(s.play(sample, 'phone', 1, [following]))
  assert.equal(calls.length, 2)
})

for (const [label, fail] of [
  ['Premium required', () => reply({ error: { reason: 'PREMIUM_REQUIRED' } }, 403)],
  ['rate limit', () => reply({}, 429, { 'Retry-After': '30' })],
  ['lost network response', () => { throw new TypeError('Connection closed') }]
]) {
  test('queued playback does not retry after ' + label, async () => {
    const { s, calls, queue } = await setup()
    queue.push(fail)
    await assert.rejects(s.play(sample, 'phone', 2, [following]))
    assert.equal(calls.length, 1)
    assert.deepEqual(JSON.parse(calls[0].body).uris, [sample.uri, following.uri])
  })
}

test('a new round during device discovery cancels the older transfer and play retry', async () => {
  const { s, calls, queue } = await setup()
  let newer
  queue.push(noActiveDevice(), () => {
    newer = s.play(following, 'phone')
    return reply({ devices: [{ id: 'phone', is_active: false }] })
  }, reply(null, 204))
  await s.play(sample, 'phone')
  await newer
  assert.deepEqual(calls.map(c => [c.method, c.url.pathname]), [
    ['PUT', '/v1/me/player/play'], ['GET', '/v1/me/player/devices'], ['PUT', '/v1/me/player/play']
  ])
  assert.deepEqual(JSON.parse(calls[2].body).uris, [following.uri])
})

const phone = { id: 'phone', name: 'My phone', type: 'Smartphone', active: false }
const secondPhone = { id: 'other', name: 'Other phone', type: 'Smartphone', active: true }
const speaker = { id: 'speaker', name: 'Gym', type: 'Speaker', active: true }
const savedPhone = { id: phone.id, name: phone.name }
const phoneSelector = async () => (await import('../../app/assets/mt-r8k2/spotify.js')).choosePhone

test('without a saved phone only an unambiguous smartphone can be chosen', async () => {
  const choosePhone = await phoneSelector()
  assert.deepEqual(choosePhone([speaker, phone]), phone)
  assert.equal(choosePhone([secondPhone, phone]), null)
  assert.equal(choosePhone([speaker]), null)
  assert.equal(choosePhone([]), null)
})

test('the saved phone ID wins over a different active phone with the original name', async () => {
  const choosePhone = await phoneSelector()
  const renamed = { ...phone, name: 'Renamed phone' }
  assert.deepEqual(choosePhone([{ ...secondPhone, name: phone.name }, renamed], savedPhone), renamed)
})

test('a rotated ID requires a unique matching smartphone name', async () => {
  const choosePhone = await phoneSelector()
  const rotated = { ...phone, id: 'new' }
  assert.deepEqual(choosePhone([speaker, secondPhone, rotated], savedPhone), rotated)
  assert.equal(choosePhone([rotated, { ...secondPhone, name: phone.name }], savedPhone), null)
})

test('a missing saved phone is never replaced by another phone or a matching speaker', async () => {
  const choosePhone = await phoneSelector()
  assert.equal(choosePhone([secondPhone], savedPhone), null)
  assert.equal(choosePhone([{ ...speaker, name: phone.name }], savedPhone), null)
  assert.equal(choosePhone([{ ...speaker, id: phone.id, name: phone.name }], savedPhone), null)
})

const deviceList = active => reply({ devices: [
  { id: speaker.id, name: speaker.name, type: speaker.type, is_active: !active },
  { id: phone.id, name: phone.name, type: phone.type, is_active: active }
] })
function checkActivation(calls, polls) {
  assert.equal(calls.length, 1 + polls)
  assert.equal(calls[0].method, 'PUT')
  assert.equal(calls[0].url.pathname, '/v1/me/player')
  assert.deepEqual(JSON.parse(calls[0].body), { device_ids: ['phone'], play: false })
  for (const req of calls.slice(1)) {
    assert.equal(req.method, 'GET')
    assert.equal(req.url.pathname, '/v1/me/player/devices')
  }
}

for (const polls of [1, 3]) {
  test('activate returns the device list as soon as poll ' + polls + ' confirms the selected phone', async () => {
    const { s, calls, queue } = await setup()
    queue.push(reply(null, 204))
    for (let i = 1; i < polls; i++) queue.push(deviceList(false))
    queue.push(deviceList(true))
    const list = await s.activate('phone')
    checkActivation(calls, polls)
    assert.deepEqual(list, [{ ...speaker, active: false }, { ...phone, active: true }])
  })
}

test('activate rejects after three unconfirmed polls and never transfers to the active speaker', async () => {
  const { s, calls, queue } = await setup()
  queue.push(reply(null, 204), deviceList(false), deviceList(false), deviceList(false))
  await assert.rejects(s.activate('phone'))
  checkActivation(calls, 3)
})

test('a missing status after accepted playback is inconclusive and never retries the write', async () => {
  const { s, calls, queue } = await setup()
  queue.push(reply(null, 204), reply({}, 404), reply({ error: { reason: 'NO_ACTIVE_DEVICE' } }, 403),
    playback(), reply({}, 503))
  await s.play(sample, phone.id)
  assert.equal(await s.state(), null)
  assert.equal(await s.state(), null)
  const status = await s.state()
  assert.deepEqual(status.device, { ...phone, active: true })
  assert.equal(status.track.uri, sample.uri)
  await assert.rejects(s.state(), { status: 503 })
  assert.deepEqual(routes(calls), ['PUT /play', 'GET /', 'GET /', 'GET /', 'GET /'])
})

test('discovery supplements an incomplete list only with the exact active unrestricted device', async () => {
  const { s, calls, queue } = await setup()
  const current = () => true
  queue.push(deviceList(true), reply({ devices: [] }), playback())
  assert.equal((await s.discover(phone.id, current)).list.length, 2)
  assert.deepEqual((await s.discover(phone.id, current)).list, [{ ...phone, active: true }])
  assert.deepEqual(routes(calls), ['GET /devices', 'GET /devices', 'GET /'])
  queue.push(reply({ devices: [] }), playback({ is_playing: false }))
  assert.deepEqual((await s.discover(phone.id, current)).list, [], 'a paused snapshot may be stale')
  for (const device of [
    { id: phone.id, is_active: false },
    { id: phone.id, is_active: true, is_restricted: true },
    { id: 'another', name: phone.name, type: phone.type, is_active: true }
  ]) {
    queue.push(reply({ devices: [] }), playback({ device }))
    assert.deepEqual((await s.discover(phone.id, current)).list, [])
  }
  assert.ok(calls.every(c => c.method === 'GET'))
})

const relinked = { ...sample, uri: 'spotify:track:regional', linked_from: { uri: sample.uri } }
test('a 404 does not restart the same song near the requested position, including a relinked track', async () => {
  const { s, calls, queue } = await setup()
  for (const item of [sample, relinked]) {
    queue.push(noActiveDevice(), deviceList(true), playback({ item, progress_ms: 12800 }))
    await s.play(sample, phone.id, 12, [following])
    assert.deepEqual(routes(calls), ['PUT /play', 'GET /devices', 'GET /'])
    assert.equal(calls[0].url.searchParams.get('device_id'), phone.id)
    calls.length = 0
  }
})

test('a queue 404 with a stale playhead retries just the opening track at the requested offset', async () => {
  const { s, calls, queue } = await setup()
  queue.push(noActiveDevice(), deviceList(true), playback({ progress_ms: 89000 }), reply(null, 204))
  await s.play(sample, phone.id, 3.2, [following])
  assert.deepEqual(routes(calls), ['PUT /play', 'GET /devices', 'GET /', 'PUT /play'])
  for (const c of [calls[0], calls[3]]) assert.equal(c.url.searchParams.get('device_id'), phone.id)
  assert.deepEqual(JSON.parse(calls[0].body), { uris: [sample.uri, following.uri], position_ms: 3200 })
  assert.deepEqual(JSON.parse(calls[3].body), { uris: [sample.uri], position_ms: 3200 })
})

test('a second 404 stops recovery, even if the selected phone still appears active', async () => {
  const { s, calls, queue } = await setup()
  queue.push(noActiveDevice(), deviceList(true), noActiveDevice(), noActiveDevice())
  await assert.rejects(s.play(sample, phone.id, 0, [following]), { status: 404 })
  assert.deepEqual(routes(calls), ['PUT /play', 'GET /devices', 'GET /', 'PUT /play'])
  assert.equal(calls[3].url.searchParams.get('device_id'), phone.id)
  assert.deepEqual(JSON.parse(calls[3].body).uris, [sample.uri])
})

const rotatedPhone = { id: 'new-id', name: phone.name, type: 'Smartphone', is_active: false }
test('recovery binds a unique rotated phone ID and rechecks the binding after transfer', async () => {
  const { s, calls, queue } = await setup()
  const choose = await phoneSelector()
  const selected = []
  const reselect = list => {
    const target = choose(list, savedPhone)
    selected.push(target)
    return target
  }
  queue.push(noActiveDevice(), reply({ devices: [rotatedPhone, { id: 'gym', type: 'Speaker', is_active: true }] }),
    reply(null, 204), reply(null, 204), reply({ devices: [{ ...rotatedPhone, is_active: true }] }), reply(null, 204))
  await s.play(sample, phone.id, 0, [following], reselect)
  assert.deepEqual(selected.map(d => [d.id, d.active]), [['new-id', false], ['new-id', true]])
  assert.deepEqual(routes(calls), ['PUT /play', 'GET /devices', 'GET /', 'PUT /', 'GET /devices', 'PUT /play'])
  assert.equal(calls[0].url.searchParams.get('device_id'), phone.id)
  assert.deepEqual(JSON.parse(calls[3].body), { device_ids: ['new-id'], play: false })
  assert.equal(calls[5].url.searchParams.get('device_id'), 'new-id')
  assert.deepEqual(JSON.parse(calls[5].body).uris, [sample.uri])
})

test('a rotated phone ID cannot be guessed from ambiguous names or a matching speaker', async () => {
  const { s, calls, queue } = await setup()
  const choose = await phoneSelector()
  const duplicate = { ...rotatedPhone, id: 'duplicate', is_active: true }
  const wrongType = { ...rotatedPhone, id: phone.id, type: 'Speaker', is_active: true }
  for (const devices of [[rotatedPhone, duplicate], [wrongType]]) {
    queue.push(noActiveDevice(), reply({ devices }), playback({ device: devices.at(-1) }))
    await assert.rejects(s.play(sample, phone.id, 0, [], list => choose(list, savedPhone)), { status: 404 })
    assert.deepEqual(routes(calls), ['PUT /play', 'GET /devices', 'GET /'])
    calls.length = 0
  }
})

test('a changed selection after transfer blocks the retry even when activation succeeded', async () => {
  const { s, calls, queue } = await setup()
  const choose = await phoneSelector()
  queue.push(noActiveDevice(), reply({ devices: [rotatedPhone] }), reply(null, 204), reply(null, 204),
    reply({ devices: [{ ...rotatedPhone, is_active: true }, { ...rotatedPhone, id: 'duplicate' }] }))
  await assert.rejects(s.play(sample, phone.id, 0, [], list => choose(list, savedPhone)), { status: 404 })
  assert.deepEqual(routes(calls), ['PUT /play', 'GET /devices', 'GET /', 'PUT /', 'GET /devices'])
  assert.deepEqual(JSON.parse(calls[3].body), { device_ids: ['new-id'], play: false })
})

test('resume recognizes playback already running on the reselected phone without restarting it', async () => {
  const { s, calls, queue } = await setup()
  const choose = await phoneSelector()
  const device = { ...rotatedPhone, is_active: true }
  queue.push(noActiveDevice(), reply({ devices: [device] }), playback({ device, progress_ms: 83000 }))
  await s.resume(phone.id, list => choose(list, savedPhone))
  assert.deepEqual(routes(calls), ['PUT /play', 'GET /devices', 'GET /'])
  assert.equal(calls[0].body, undefined)
  assert.equal(calls[0].url.searchParams.get('device_id'), phone.id)
})

test('confirmation waits through a missing snapshot, paused song and wrong device for actual playback', async () => {
  const { s, calls, queue } = await setup()
  queue.push(noActiveDevice(), playback({ is_playing: false }),
    playback({ device: { id: 'speaker', is_active: true } }), playback({ item: relinked }))
  const confirmed = await s.confirmPlayback(phone.id, sample, () => true)
  assert.equal(confirmed.deviceId, phone.id)
  assert.equal(confirmed.playing, true)
  assert.equal(confirmed.originalUri, sample.uri)
  assert.deepEqual(routes(calls), ['GET /', 'GET /', 'GET /', 'GET /'])
})

test('confirmation stops polling and rejects when the requested song never plays on an eligible target', async () => {
  const { s, calls, queue } = await setup()
  queue.push(playback({ item: { ...sample, uri: following.uri } }),
    playback({ device: { id: phone.id, is_active: true, is_restricted: true } }),
    playback({ device: { id: 'another', is_active: true } }), reply(null, 204))
  await assert.rejects(s.confirmPlayback(phone.id, sample, () => true), /confirmed/)
  assert.deepEqual(routes(calls), ['GET /', 'GET /', 'GET /', 'GET /'])
})

test('cancelling confirmation while a valid response is in flight prevents a late start', async () => {
  const { s, calls, queue } = await setup()
  let current = true
  queue.push(() => { current = false; return playback() })
  assert.equal(await s.confirmPlayback(phone.id, sample, () => current), null)
  assert.deepEqual(routes(calls), ['GET /'])
})

test('cancelling during the playback snapshot prevents rebinding, transfer and retry', async () => {
  const { s, calls, queue } = await setup()
  let rebound = false
  queue.push(noActiveDevice(), deviceList(false), () => { s.cancelPending(); return reply(null, 204) })
  await s.play(sample, phone.id, 0, [], list => { rebound = true; return list[0] })
  assert.equal(rebound, false)
  assert.deepEqual(routes(calls), ['PUT /play', 'GET /devices', 'GET /'])
})

test('device list and playback report volume only for supported, unrestricted players with a valid level', async () => {
  const { s, queue } = await setup()
  const base = { id: phone.id, name: phone.name, type: phone.type, is_active: true, supports_volume: true }
  for (const [properties, expected] of [
    [{ volume_percent: 0 }, 0], [{ volume_percent: 47 }, 47], [{ volume_percent: 100 }, 100],
    [{ supports_volume: false, volume_percent: 60 }], [{ supports_volume: 'true', volume_percent: 60 }],
    [{ supports_volume: undefined, volume_percent: 60 }], [{}],
    ...[null, -1, 101, 3.5, '38'].map(volume_percent => [{ volume_percent }])
  ]) {
    const device = { ...base, ...properties }
    queue.push(reply({ devices: [device] }), playback({ device }))
    const listed = await s.devices()
    const result = { ...phone, active: true }
    if (expected !== undefined) result.volume = expected
    assert.deepEqual(listed, [result])
    assert.deepEqual((await s.state()).device, result)
  }
  const restricted = { ...base, volume_percent: 40, is_restricted: true }
  queue.push(reply({ devices: [restricted] }), playback({ device: restricted }))
  assert.deepEqual(await s.devices(), [])
  assert.equal((await s.state()).device, null)
})

test('volume changes send an authenticated PUT to only the specified device, including 0 and 100', async () => {
  const { s, calls, queue } = await setup()
  const target = 'phone 1&device_id=other'
  for (const level of [0, 42, 100]) {
    queue.push(reply(null, 204))
    await s.setVolume(target, level)
    const req = calls.at(-1)
    assert.equal(req.headers.Authorization, 'Bearer test-access')
    assert.deepEqual(req.url.searchParams.getAll('device_id'), [target])
    assert.deepEqual(req.url.searchParams.getAll('volume_percent'), [String(level)])
    assert.equal(req.body, undefined)
  }
  assert.deepEqual(routes(calls), ['PUT /volume', 'PUT /volume', 'PUT /volume'])
})

test('invalid volume targets and levels are rejected before any request', async () => {
  const { s, calls } = await setup()
  for (const target of [undefined, null, '', '  ', 1]) await assert.rejects(s.setVolume(target, 30), /device/)
  for (const level of [undefined, null, -1, 101, 42.5, '20', NaN, Infinity]) {
    await assert.rejects(s.setVolume(phone.id, level), /volume/)
  }
  assert.equal(calls.length, 0)
})

test('an expired fade step cannot write before or after refreshing the token', async () => {
  const { s, calls, queue } = await setup()
  let current = false
  await s.setVolume(phone.id, 30, () => current)
  assert.equal(calls.length, 0)
  current = true
  queue.push(reply({}, 401), () => { current = false; return reply({ ...grant, access_token: 'new' }) })
  await s.setVolume(phone.id, 30, () => current)
  assert.deepEqual(calls.map(c => c.url.pathname), ['/v1/me/player/volume', '/api/token'])
})

test('volume requests never wait for or block playback commands', async () => {
  const { s, calls, queue } = await setup()
  const volume = () => s.setVolume(phone.id, 25)
  const play = () => s.play(sample, phone.id)
  for (const [first, second, order] of [
    [volume, play, ['PUT /volume', 'PUT /play']], [play, volume, ['PUT /play', 'PUT /volume']]
  ]) {
    let release
    queue.push(() => new Promise(resolve => { release = () => resolve(reply(null, 204)) }), reply(null, 204))
    const pending = first()
    await new Promise(setImmediate)
    const next = second()
    await new Promise(setImmediate)
    const inFlight = routes(calls)
    release()
    await Promise.all([pending, next])
    assert.deepEqual(inFlight, order)
    calls.length = 0
  }
})

test('volume errors never trigger device discovery, transfer, fallback or a repeat write', async () => {
  const { s, calls, queue } = await setup()
  for (const failure of [noActiveDevice(), reply({}, 403), reply({}, 503), () => { throw new TypeError('Network lost') }]) {
    queue.push(failure)
    await assert.rejects(s.setVolume(phone.id, 35))
    assert.deepEqual(routes(calls), ['PUT /volume'])
    assert.equal(calls[0].url.searchParams.get('device_id'), phone.id)
    calls.length = 0
  }
})

test('a stalled volume change times out quickly without resending the request', { timeout: 3000 }, async () => {
  const { s, calls, queue } = await setup()
  queue.push(req => new Promise((resolve, reject) => {
    req.signal.addEventListener('abort', () => reject(req.signal.reason), { once: true })
  }))
  await assert.rejects(s.setVolume(phone.id, 35), /too long/)
  assert.deepEqual(routes(calls), ['PUT /volume'])
  assert.equal(calls[0].signal.aborted, true)
})

test('rate-limited fade steps respect the Spotify retry window', async () => {
  const { s, calls, queue } = await setup()
  queue.push(reply({}, 429, { 'Retry-After': '30' }))
  await assert.rejects(s.setVolume(phone.id, 35), { status: 429 })
  await assert.rejects(s.setVolume(phone.id, 25), { status: 429 })
  assert.deepEqual(routes(calls), ['PUT /volume'])
})
