import test from 'node:test'
import assert from 'node:assert/strict'
import {createRestFade, restLevel} from '../../app/assets/mt-r8k2/rest-fade.js'

function setup(){
  const device={id:'phone',active:true,volume:100}
  const position={elapsed:0,left:10000},writes=[],warnings=[]
  const spotify={
    connected:true,
    async devices(){return [{...device}]},
    async setVolume(id,value,current){
      if(!current())return null
      writes.push([id,value])
      device.volume=value
      return null
    }
  }
  const fade=createRestFade(spotify,level=>warnings.push(level))
  const begin=(fadeIn=true,current=()=>true)=>fade.begin(device,()=>position,current,fadeIn)
  function tick(elapsed,left=10000-elapsed){
    Object.assign(position,{elapsed,left})
    return fade.tick()
  }
  return {device,spotify,writes,warnings,fade,begin,tick}
}

test('both 2.5s ramps compress symmetrically in short rests and skip sub-two-second rests',()=>{
  const levels=(ms,times)=>times.map(t=>restLevel(t,ms-t))
  assert.deepEqual(levels(10000,[0,625,1250,1875,2500,7499,7500,8125,8750,9375]),
    [.08,.28,.52,.76,1,1,.76,.52,.28,.08])
  assert.deepEqual(levels(4000,[0,500,1000,1500,2000,2500,3000,3500]),[.08,.28,.52,.76,.76,.52,.28,.08])
  assert.deepEqual(levels(1999,[0,1000,1998]),[1,1,1])
  assert.equal(restLevel(10000,0),1)
})

test('only changes levels once per step and restores the original device volume on end',async()=>{
  const {device,begin,tick,fade,writes}=setup()
  device.volume=50
  await begin()
  for(const t of [100,625,1250,1875,2500,7000,7500,8125,8750,9375])await tick(t)
  assert.equal(fade.adjusting,true)
  await fade.end()
  await fade.end()
  assert.equal(fade.adjusting,false)
  assert.deepEqual(writes,[4,14,26,38,50,38,26,14,4,50].map(v=>['phone',v]))
})

test('joining mid-rest skips fade-in and extending a rest restores its current baseline',async()=>{
  const {device,begin,tick,writes,fade}=setup()
  await begin(false)
  await tick(1000)
  device.volume=75
  await tick(9000)
  await tick(9100,8000)
  await fade.end()
  assert.deepEqual(writes,[['phone',21],['phone',75]])
})

test('manual changes override both a pending fade step and restoration',async()=>{
  for(const duringRamp of [true,false]){
    const {device,begin,tick,writes,fade}=setup()
    await begin()
    device.volume=63
    if(duringRamp){await tick(1250);await tick(9000)}
    await fade.end()
    assert.equal(device.volume,63)
    assert.deepEqual(writes,[['phone',8]])
  }
})

test('never restores to a replacement output or after disconnection',async()=>{
  for(const connected of [true,false]){
    const {spotify,begin,writes,warnings,fade}=setup()
    await begin()
    spotify.connected=connected
    if(connected)spotify.devices=async()=>[{id:'speaker',active:true,volume:8}]
    await fade.end()
    assert.deepEqual(writes,[['phone',8]])
    assert.deepEqual(warnings,connected?[100]:[])
  }
})

test('a skip cancels an outstanding device read',async()=>{
  const {device,spotify,begin,writes,fade}=setup()
  let resolve
  spotify.devices=()=>new Promise(done=>{resolve=done})
  const start=begin(),stop=fade.end()
  resolve([device])
  await Promise.all([start,stop])
  assert.deepEqual(writes,[])
})

test('restoration waits for a pending pause to avoid a burst of loud music',async()=>{
  const {device,begin,fade}=setup()
  await begin()
  let paused
  const stop=fade.end(new Promise(done=>{paused=done}))
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(device.volume,8)
  paused()
  await stop
  assert.equal(device.volume,100)
})

test('a skip cancels queued writes and restores an in-flight write only after it lands',async()=>{
  for(const elapsed of [0,625,2500])for(const sent of [false,true]){
    const {device,spotify,begin,tick,writes,fade}=setup()
    if(elapsed)await begin() // The first attenuation has already landed.
    const write=spotify.setVolume
    let finish
    const started=new Promise(resolve=>{
      spotify.setVolume=async(id,value,current)=>{
        spotify.setVolume=write
        await new Promise(done=>{finish=done;resolve()})
        return write(id,value,()=>sent||current())
      }
    })
    const start=elapsed?tick(elapsed):begin()
    await started
    const stop=fade.end()
    finish()
    await Promise.all([start,stop])
    assert.equal(device.volume,100,'Skip during '+elapsed+'ms write, sent='+sent)
    const expected=elapsed||sent?[8,100]:[]
    if(sent&&elapsed===625)expected.splice(1,0,28)
    assert.deepEqual(writes,expected.map(v=>['phone',v]))
  }
})

test('unsupported, muted, inactive or stale devices receive no writes',async()=>{
  for(const patch of [{volume:undefined},{volume:0},{active:false},{id:''},null]){
    const {device,begin,tick,fade,writes}=setup()
    Object.assign(device,patch)
    await begin(true,()=>patch!==null)
    await tick(9500)
    await fade.end()
    assert.deepEqual(writes,[])
  }
})
