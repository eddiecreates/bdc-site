import test from 'node:test'
import assert from 'node:assert/strict'
import {createLibrary} from '../../app/assets/mt-r8k2/saved.js'
import {fmt,preset} from '../../app/assets/mt-r8k2/session.js'

function fixture(t,saved=[]){
  const state={tab:'quick',quick:{name:'Timer setup',blocks:[preset('roll')]},saved}
  const ui={name:{select(){}},star:{},writes:true}
  const page=globalThis.document
  globalThis.document={querySelector:key=>key==='#preset-name'?ui.name:ui.star,querySelectorAll:()=>[]}
  t.after(()=>{if(page)globalThis.document=page;else delete globalThis.document})
  const lib=createLibrary({
    state,selected:()=>state[state.tab],modal:(id,title,body)=>Object.assign(ui,{id,title,body}),
    btn:(act,label)=>label,tiny:()=>'',icon:key=>'['+key+']',esc:s=>String(s).replaceAll('<','&lt;'),
    note:s=>s,fmt,close:()=>{ui.id=null},toast:text=>{ui.toast=text},persist:()=>ui.writes,
    load:(entry,repeat=false)=>Object.assign(ui,{entry,repeat}),render:()=>{}
  })
  return {state,ui,...lib}
}

test('save a named timer with a favourite icon and keep it separate from the current draft',t=>{
  const {state,actions,ui,html,favourites}=fixture(t)
  state.seed=7429
  assert.doesNotMatch(html(),/Open mat|Competition/)
  actions.save()
  assert.match(ui.body,/value="" placeholder="Timer setup"/)
  ui.name.value='  <No gi>  '
  ui.star.checked=true
  actions['preset-icon']('flame')
  actions['save-now']()
  assert.equal(favourites()[0].name,'<No gi>')
  assert.equal(state.quick.icon,'flame')
  assert.match(html(),/\[flame\].*&lt;No gi>/)
  assert.equal(state.saved.length,1)
  state.seed=123
  actions['load-preset']('0')
  assert.equal(ui.entry.seed,7429)
  assert.equal(ui.repeat,false)
  ui.entry.blocks[0].count=2
  state.quick.blocks[0].count=1
  assert.equal(state.saved[0].blocks[0].count,6)
  actions.favourite('0')
  assert.equal(favourites().length,0)
})

test('old class presets survive rename, delete confirmation and storage failures',t=>{
  const old={name:'Friday',tab:'builder',blocks:[preset('warmup'),preset('roll')]}
  const {actions,state,ui,html}=fixture(t,[old])
  assert.match(html(),/2 blocks · 45:00/)
  actions['edit-preset']('0')
  ui.name.value='Friday gi'
  actions['preset-icon']('users')
  ui.writes=false
  actions['save-now']()
  assert.deepEqual(state.saved,[old])
  ui.writes=true
  actions['save-now']()
  assert.deepEqual(state.saved[0].blocks,old.blocks)
  assert.equal(state.saved[0].name,'Friday gi')
  assert.equal(state.saved[0].icon,'users')
  actions['delete-preset']('0')
  assert.equal(state.saved.length,1)
  actions['confirm-delete']('0')
  assert.equal(state.saved.length,0)
})

test('same-name preset changes require confirmation and rename cannot merge two presets',t=>{
  const old={name:'Slow',tab:'quick',blocks:[preset('roll',{count:2})]}
  const {actions,state,ui}=fixture(t,[old,{...old,name:'Fast'}])
  actions['edit-preset']('1')
  ui.name.value=' slow '
  actions['save-now']()
  assert.match(ui.toast,/in use/)
  assert.equal(state.saved[1].name,'Fast')
  actions.save()
  ui.name.value='Slow'
  actions['save-now']()
  assert.equal(ui.id,'replace-preset')
  assert.deepEqual(state.saved[0],old)
  actions['replace-preset']()
  assert.equal(state.saved[0].blocks[0].count,6)
  assert.equal(state.saved.length,2)
})

test('history records actual times and repeats an immutable copy of the original setup',t=>{
  const {actions,state,ui,latest,record,html}=fixture(t)
  const session={tab:'quick',...state.quick}
  const run={origin:1720000000000},stats={work:76,rest:15,completed:2}
  record(session,run,stats,false)
  assert.match(html(),/Stopped early/)
  record(session,run,stats,true)
  record(session,run,stats,false)
  assert.equal(state.history.length,1)
  assert.ok(latest().finished)
  stats.work=0
  session.blocks[0].count=1
  assert.match(html(),/2 rounds · 1:16 work · 0:15 rest/)
  actions['review-session'](0)
  assert.equal(ui.repeat,false)
  ui.entry.blocks[0].count=4
  actions['repeat-session'](0)
  assert.equal(ui.repeat,true)
  assert.equal(ui.entry.blocks[0].count,6)
  for(let i=1;i<35;i++)record(session,{origin:run.origin+i},stats,true)
  assert.equal(state.history.length,30)
  assert.equal(latest().origin,run.origin+34)
  assert.equal(state.history.at(-1).origin,run.origin+5)
})
