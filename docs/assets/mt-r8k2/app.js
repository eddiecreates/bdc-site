import {icon} from './icons.js?v=3.1.0'
import {kinds,blank,starterClasses,starterTimers,fmt,clock,hasMusic,compose,begin,remaining,finishAt,advance,pause,skip,adjustTime,restartStep,undoSkip,canUndo,totals,waiting,releaseStart} from './session.js?v=3.1.1'
import {createLibrary} from './saved.js?v=3.1.0'
import {spotify,isPhone,choosePhone,matchesPlayback} from './spotify.js?v=3.1.2'
import {createRestFade,canFade} from './rest-fade.js?v=3.1.2'
import {unlockSound,cue,silence,wake} from './cues.js'

const $=s=>document.querySelector(s)
const $$=s=>[...document.querySelectorAll(s)]
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))
const copy=x=>JSON.parse(JSON.stringify(x))
const rand=()=>Math.floor(Math.random()*2147483647)
const CLIENT='415ae0fd7a4448408fcbfca26e86724b'
const store={
  get(k,alt){try{return JSON.parse(localStorage.getItem(k))??alt}catch{return alt}},
  set(k,v){try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
}
const old=store.get('mt_cfg',{})
const legacy={roll:old.plRoll||'',rest:old.plRest||'',intro:'',hype:old.plHype||''}
const neutral=tab=>tab==='quick'?{name:'Timer setup',blocks:[blank()]}:{name:'Class setup',blocks:[blank({count:1,rest:0})]}
const launch=neutral('quick')
if(old.rounds)launch.blocks[0]=blank({mode:({fixed:'time',song:'song',class:'fit'})[old.mode]||'time',count:old.rounds,work:old.roll,
  rest:old.rest,target:(old.cls||26)*60,end:old.end||'20:30',by:old.by==='end'?'end':'length',playlists:legacy,match:old.fit!==false,partners:old.sw!==false})
const state=store.get('mat.v3.setup',{
  tab:'quick',quick:launch,builder:neutral('builder'),seed:rand(),saved:[],
  prefs:{prep:old.prep??10,half:old.half!==false,w60:old.w60!==false,w30:old.w30!==false,w10:old.w10!==false,cd:old.cd!==false,
    voice:false,volume:0.8,muted:false,device:'',deviceName:old.dev||'',openPlan:false}
})
const prefs=state.prefs
const selected=()=>state[state.tab]
const quick=()=>state.quick.blocks[0]
const persist=()=>store.set('mat.v3.setup',state)
// Retire factory choices while keeping custom blocks, playlist assignments and saved items.
if(!state.customSetup){
  for(const tab of ['quick','builder']){
    const set=state[tab],factory=(tab==='quick'?starterTimers():starterClasses()).find(s=>s.name===set.name)
    if(!factory||state.saved.some(s=>s.tab===tab&&s.name===set.name))continue
    if(tab==='builder'&&JSON.stringify(factory.blocks)===JSON.stringify(set.blocks))state.builder=neutral(tab)
    else set.name=neutral(tab).name
  }
  state.customSetup=true
  prefs.openPlan=false
}
let savedOpen=false,locked=false,holdTimer,undoTimer
let run=null,plan=null,done=false,view='',draft=null,edit=-1,source=null,toastTimer,focusTimer
let lists=[],devices=[],library=new Map(),pending=new Map(),loading=false,libraryError='',refreshEpoch=0
let speaker=null,checking=false,preview=0,previewTarget='',musicVersion=0,resumeSession=null
const output=()=>speaker||prefs.phone
const deviceId=()=>output()?.id
const listedOutput=()=>devices.find(d=>d.id===deviceId()&&(speaker||isPhone(d)))
let lastTick='',lastElapsed=0,playing=false,musicState=null,musicIssue='',musicPaused=false,opening=false,pendingPlay=null
const sheet=$('#sheet'),config=$('#config'),stage=$('#stage'),board=$('#board')
const current=()=>run?.steps[run.i]
const activeRow=()=>run?.plan.rows[current()?.at]||null
const soundOptions=text=>({volume:prefs.muted?0:prefs.volume,voice:prefs.voice,text})
const ring=(key,text)=>cue(key,soundOptions(text))
const connected=()=>spotify.connected
const restFade=createRestFade(spotify,level=>toast('Check Spotify volume. It was '+level+'% before the rest fade.'))
let changeSong=0
const listName=id=>lists.find(x=>x.id===id)?.name||''
const tools=()=> {
  $('#sound').innerHTML=icon(prefs.muted?'mute':'sound')
  $('#sound').setAttribute('aria-label',prefs.muted?'Unmute cues':'Mute cues')
  $('#sound').setAttribute('aria-pressed',String(!prefs.muted))
  $$('nav button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.value===(savedOpen?'saved':state.tab)))
}
const tiny=(act,k,title,v='')=>'<button class="icon" data-act="'+act+'" data-value="'+esc(v)+'" aria-label="'+esc(title)+'" title="'+esc(title)+'">'+icon(k)+'</button>'
const btn=(act,label,cl='default',v='')=>'<button data-act="'+act+'" class="'+cl+'" data-value="'+esc(v)+'">'+label+'</button>'
const note=(txt,w='')=>'<div class="note '+w+'">'+esc(txt)+'</div>'
const opt=(val,key,txt)=>'<option value="'+esc(key)+'" '+(String(val)===String(key)?'selected':'')+'>'+esc(txt)+'</option>'
const field=(label,content)=>'<label class="field">'+label+content+'</label>'
const textInput=(id,val)=>'<input id="'+id+'" maxlength="40" autocomplete="off" value="'+esc(val)+'">'
const toggle=(key,label,v)=>'<label class="row"><span>'+esc(label)+'</span><input type="checkbox" role="switch" data-toggle="'+key+'" '+(v?'checked':'')+'></label>'
const tabs=(field,choices,val)=>'<div class="seg">'+Object.entries(choices).map(([k,v])=>'<button data-act="tab" data-key="'+field+'" data-value="'+k+'" aria-pressed="'+(val===k)+'">'+v+'</button>').join('')+'</div>'
const menuRow=(act,label,value,k='',v='')=>btn(act,'<span class="label">'+(k?icon(k):'')+esc(label)+'</span><span class="value"><span class="ellipsis">'+esc(value)+'</span>'+icon('right')+'</span>','row',v)
function toast(text){
  if(sheet.open&&$('#sheet-error')){$('#sheet-error').textContent=text;return}
  clearTimeout(toastTimer)
  $('#toast').textContent=text;$('#toast').hidden=false
  toastTimer=setTimeout(()=>$('#toast').hidden=true,4300)
}
function modal(id,title,html,foot=''){
  const y=view===id?sheet.scrollTop:0
  $('#toast').hidden=true
  view=id
  sheet.innerHTML='<header class="sheet-head"><h2 id="sheet-title">'+esc(title)+'</h2>'+tiny('close','close','Close')+'</header>'+
   '<div class="sheet-body">'+html+'</div><div class="sheet-buttons"><div id="sheet-error" role="status"></div>'+foot+'</div>'
  if(!sheet.open)sheet.showModal()
  sheet.scrollTop=y
}
function close(){
  sheet.close();view='';draft=null;edit=-1;source=null
}
function dismiss(){
  if(view==='music')stopPreview()
  if((view==='spotify'||view==='music')&&resumeSession){restoreDialog();return}
  if(view==='restore'){resumeSession=null;speaker=null}
  if(view==='number'&&['range','music'].includes(numberOrigin)){musicDialog(numberOrigin);return}
  if(view==='number'&&numberOrigin==='settings'){settings();return}
  if(view==='number'&&draft){blockDialog();return}
  if((view==='music'||view==='range')&&draft){blockDialog();return}
  close()
}
sheet.addEventListener('cancel',e=>{e.preventDefault();dismiss()})
sheet.addEventListener('click',e=>{if(e.target===sheet){const r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()}})
const stepSpec={
  count:['Rounds',1,1,60],work:['Round length',30,5,7200],rest:['Rest',15,0,1800],
  target:['Duration',60,30,14400],min:['Shortest',30,30,1800],max:['Longest',30,30,3600],prep:['Get ready',5,0,120]
}
const reading=(k,v)=>k==='count'?v:v===-1?'Song':fmt(v)
function step(b,k,label){
  const [t,,min,max]=stepSpec[k]
  return '<div class="row"><span>'+esc(label||t)+'</span><div class="control">'+[-1,0,1].map(dir=>dir?
    '<button class="icon" data-act="step" data-key="'+k+'" data-value="'+dir+'" aria-label="'+(dir<0?'Decrease ':'Increase ')+t.toLowerCase()+'" '+((dir<0?b[k]<=min:b[k]>=max)?'disabled':'')+'>'+icon(dir<0?'minus':'plus')+'</button>':
    '<button class="number" aria-label="Set '+t.toLowerCase()+'" data-act="number" data-value="'+k+'">'+reading(k,b[k])+'</button>').join('')+'</div></div>'
}
function describe(b){
  const core=b.mode==='fit'?b.by==='end'?'Until '+b.end:fmt(b.target)+' total':b.count+' × '+(b.mode==='song'?'1 song':fmt(b.work))
  return core+(b.count>1||b.mode==='fit'?' · '+(b.rest<0?'Song rest':b.rest?fmt(b.rest)+' rest':'No rest'):'')
}
function musicRow(b){
  const title=(!b?'Music':listName(b.playlists.roll)||(hasMusic(b)?'Round music':'Music'))
  return btn(b?'music':'spotify',icon('music')+'<span class="grow"><span class="ellipsis">'+esc(title)+'</span>'+readiness()+'</span>'+icon('right'),'music-row')
}
function fields(b,isBlock=false){
  const fit=b.mode==='fit',byEnd=fit&&!isBlock&&b.by==='end'
  const keys=[fit?'target':'count',...(b.mode==='time'||fit&&!b.playlists.roll?['work']:[]),...(fit||b.count>1?['rest']:[])]
  const values=keys.map(k=>{
    const label={target:'Duration',count:'Rounds',work:fit?'Ideal round':'Work',rest:'Rest'}[k]
    if(k==='target'&&byEnd)return '<label class="value-cell"><span>Finish at</span><input type="time" id="end-time" value="'+esc(b.end)+'"></label>'
    const [name,,min,max]=stepSpec[k]
    const adjust=dir=>'<button data-act="step" data-key="'+k+'" data-value="'+dir+'" aria-label="'+(dir<0?'Decrease ':'Increase ')+name.toLowerCase()+'" '+((dir<0?b[k]<=min:b[k]>=max)?'disabled':'')+'>'+icon(dir<0?'minus':'plus')+'</button>'
    return '<div class="value-cell"><button data-act="number" data-value="'+k+'" aria-label="Set '+name.toLowerCase()+', '+reading(k,b[k])+'"><span>'+label+'</span><strong>'+reading(k,b[k])+'</strong></button>'+
      '<div class="mini-step">'+adjust(-1)+adjust(1)+'</div></div>'
  }).join('')
  return tabs('mode',{time:'Timed',song:'By song',fit:'Fit to time'},b.mode)+
    (fit&&!isBlock?tabs('by',{length:'Duration',end:'End time'},b.by):'')+
    '<div class="values">'+values+'</div>'+musicRow(b)+
    (fit&&b.playlists.roll?toggle('whole','Finish the last song',b.finish==='song'):'')+
    (isBlock?toggle('swap','Switch roles halfway',b.swap)+toggle('partners','Switch partners at rest',b.partners):'')
}
function shortcuts(){
  const last=presets.latest()
  const favs=presets.favourites()
  if(!last&&!favs.length)return ''
  return '<div class="shortcuts">'+(last?btn('repeat-last',icon('reset')+'Repeat last','shortcut'):'')+
    favs.map(e=>btn('load-preset',icon(e.icon||'save')+'<span class="ellipsis">'+esc(e.name)+'</span>','shortcut',state.saved.indexOf(e))).join('')+'</div>'
}
function setup(){
  tools()
  $('#workspace').hidden=savedOpen
  $('#saved').hidden=!savedOpen
  if(savedOpen){$('#saved').innerHTML=presets.html();return}
  $('#saved').replaceChildren()
  if(run){livePanel();return}
  const build=state.tab==='builder',set=selected()
  config.classList.toggle('long',build||quick().mode==='fit')
  config.innerHTML='<div class="row-head"><h2 class="setup-heading">'+(set.icon?icon(set.icon):'')+'<span class="ellipsis">'+esc(set.name)+'</span></h2>'+btn('save',icon('save')+'Save','minimal')+'</div>'+
    (build?'<div class="block-list">'+set.blocks.map((b,i)=>'<div class="block">'+btn('edit','<span class="index">'+(i+1)+'</span><span class="grow ellipsis">'+esc(b.name)+'<small class="ellipsis">'+esc(describe(b))+'</small></span>'+icon('edit'),'choice',i)+'</div>').join('')+'</div>'+
      btn('add',icon('plus')+'Add block','default big')+musicRow(null):fields(quick()))+shortcuts()
}
function blockDialog(){
  const b=draft,n=selected().blocks.length
  modal('block',edit<0?'Add block':'Edit block',field('Activity','<select id="activity">'+Object.entries(kinds).map(([k,[v]])=>opt(b.kind,k,v)).join('')+'</select>')+
    field('Block name',textInput('block-name',b.name))+field('Opening cue (optional)', '<input id="block-cue" value="'+esc(b.instruction)+'" maxlength="48" placeholder="Start in closed guard">')+fields(b,true)+
    (edit>=0?'<div class="inline btop">'+(edit>0?btn('move','Move up','default','-1'):'')+(edit<n-1?btn('move','Move down','default','1'):'')+
       tiny('duplicate','copy','Duplicate block')+(n>1?tiny('remove','bin','Remove block'):'')+'</div>':''),
    btn('block-done',edit<0?'Add to class':'Save block','primary'))
}
function saveBlock(action='save'){
  draft.name=draft.name.trim()||kinds[draft.kind][0]
  const arr=state.builder.blocks
  if(edit<0)arr.push(draft)
  else if(action==='duplicate')arr.splice(edit+1,0,copy(draft))
  else if(action==='remove')arr.splice(edit,1)
  else {arr.splice(edit,1);arr.splice(edit+(Number(action)||0),0,draft)}
  close();update();loadSelections()
}
let numberKey='',numberOrigin=''
function numberDialog(k){
  numberKey=k;numberOrigin=view
  const obj=k==='prep'?prefs:['range','music'].includes(view)?source:draft||quick(), v=Math.max(0,obj[k]),time=k!=='count'
  const hints={work:[30,60,120,180,300,360],rest:[0,10,15,20,30,60,90,-1],target:[600,900,1200,1800,2700,3600],prep:[0,5,10,15,30,60]}
  const input=(label,id,val)=>'<label class="field unit">'+label+'<input type="number" inputmode="numeric" id="'+id+'" min="0" value="'+val+'"></label>'
  modal('number',stepSpec[k][0],(time?'<div class="field-row">'+input('Minutes','number-a',Math.floor(v/60))+input('Seconds','number-b',v%60)+'</div>':input('Number of rounds','number-a',v))+
    (hints[k]?'<div class="inline">'+hints[k].map(s=>btn('set-value',s===0?'None':reading(k,s),'default',s)).join('')+'</div>':'')+
    (k==='rest'?note('Song uses the full rest track. Without one, rest lasts 1:00.'):''),
    btn('number-done','Done','primary'))
}
function setNumber(k,value){
  const origin=view==='number'?numberOrigin:view
  const obj=k==='prep'?prefs:(origin==='music'||origin==='range')?source:draft||quick()
  const [, ,min,max]=stepSpec[k]
  if(k==='rest'&&value===-1)obj[k]=-1
  else if(!Number.isFinite(value)||value<min||value>max){
    toast('Choose a value between '+reading(k,min)+' and '+reading(k,max)+'.');return
  }else obj[k]=Math.round(value)
  if(k==='min')obj.max=Math.max(obj.min,obj.max)
  if(k==='max')obj.min=Math.min(obj.min,obj.max)
  if(k==='prep'){settings();update();return}
  if(origin==='music'||origin==='range'){musicDialog(origin);return}
  if(draft)blockDialog();else{if(sheet.open)close();update()}
}
function settings(){
  const warnings=toggle('half','Halfway',prefs.half)+toggle('w60','1 minute left',prefs.w60)+toggle('w30','30 seconds left',prefs.w30)+toggle('w10','10 seconds left',prefs.w10)
  const switching=state.tab==='quick'&&!run?toggle('partners','Switch partners at rest',quick().partners)+toggle('swap','Switch roles halfway',quick().swap):''
  modal('settings','Settings',
    '<div class="stack">'+step(prefs,'prep')+toggle('cd','3–2–1 countdown',prefs.cd)+toggle('voice','Spoken instructions',prefs.voice)+'</div>'+
    field('Cue volume','<input type="range" id="volume" min="0" max="100" value="'+Math.round(prefs.volume*100)+'">')+
    btn('test',icon('sound')+'Test cues','default')+
    '<details class="settings-group"><summary>Round warnings'+(switching?' and partners':'')+'</summary><div class="stack">'+warnings+switching+'</div></details>'+
    '<div class="fields">Time adjustment'+tabs('adjust',{15:'15 seconds',30:'30 seconds'},String(prefs.adjust||30))+'</div>'+
    '<div class="stack">'+menuRow('spotify','Spotify',connected()?'Connected':'Connect','spotify')+
    (connected()&&!run?btn('disconnect','Disconnect Spotify','text-red'):'')+'</div>',btn('close','Done','primary'))
}

function spotifyDialog(){
  if(!source&&!run&&!resumeSession&&(draft||state.tab==='quick'))source=copy(draft||quick())
  musicDialog()
}

let deviceProbe=0,deviceBusy='',deviceIssue='',musicSeed=null,testing=false,checkTimer=0
function readiness(compact=false){
  const d=listedOutput()
  const [tone,text]=!connected()?['missing','Not connected']:
    deviceBusy||opening?['waiting','Checking…']:
    !d||deviceIssue?['missing',deviceIssue?'Check device':output()?'Offline':devices.length?'Choose device':'Offline']:
    waiting(run)&&musicIssue?['missing','Check playback']:
    d.active?['ready','Ready']:['waiting','Inactive']
  const name=connected()&&(d||output())?.name
  const label='Spotify · '+(name?'<span class="ellipsis">'+esc(name)+'</span> · ':'')
  return '<span class="readiness '+tone+'" data-ready="'+(compact?'compact':'full')+'" role="status" aria-label="'+
    esc((name||'Spotify')+', '+text)+'">'+(compact?'':label)+text+'</span>'
}
function displayReadiness(){
  for(const item of $$('[data-ready]'))item.outerHTML=readiness(item.dataset.ready==='compact')
}
function setDevices(list){
  const previousId=deviceId()
  devices=list
  // Carry over an earlier choice only if it is a confirmed phone.
  const legacy=devices.find(d=>d.id===prefs.device)
  const previous=legacy?(isPhone(legacy)?legacy:null):prefs.deviceName?{name:prefs.deviceName}:null
  const phone=choosePhone(devices,prefs.phone||previous)
  if(phone&&(prefs.phone?.id!==phone.id||prefs.phone.name!==phone.name)){
    prefs.phone={id:phone.id,name:phone.name}
    persist()
  }
  if(deviceId()!==previousId)restFade.end()
}
function reselect(list){
  setDevices(list)
  displayReadiness()
  return listedOutput()
}
function devicePicker(){
  const chosen=listedOutput(),phones=devices.filter(isPhone)
  const choices=[...phones,...devices.filter(d=>!isPhone(d))]
  const empty=output()?output().name+' · offline':phones.length?'Choose your phone':'My phone · offline'
  const options=(chosen?'':'<option disabled selected value="">'+esc(empty)+'</option>')+
    choices.map(d=>opt(chosen?.id,d.id,d.name+(isPhone(d)?'':' · this session')+(d.active?' · active':''))).join('')
  const hint=deviceIssue||(!chosen?
    phones.length?'Choose your phone. Other devices apply to one session only.':'Open Spotify on your phone, play a song, then refresh.':
    !chosen.active?(run?'Retry to activate this device.':'Start checks and activates this device.'):
    speaker?'This device applies to one session only.':'')
  return '<div class="line">'+readiness(true)+btn('refresh',icon('reset')+'Refresh','minimal')+'</div>'+
    field('Play on','<select id="device">'+options+'</select>')+
    (hint&&!deviceBusy?'<small>'+esc(hint)+'</small>':'')
}
async function selectDevice(id){
  const d=devices.find(item=>item.id===id)
  if(!d||d===listedOutput())return
  const session=run,step=current()
  const restart=run&&!done&&!run.paused&&playing&&!musicPaused
  const stopped=Promise.all([stopPreview(),stopMusic()])
  speaker=isPhone(d)?null:{id:d.id,name:d.name}
  if(isPhone(d))prefs.phone={id:d.id,name:d.name}
  deviceIssue=''
  persist()
  if(run){run.speaker=speaker;checkpoint();playerPanel()}
  if(waiting(run)){controls();paint()}
  displayReadiness()
  if(view==='music')musicDialog()
  if(!restart)return
  const sameStep=()=>session===run&&step===current()&&!done&&!run.paused&&deviceId()===id
  await stopped
  try{
    if(sameStep()&&await verifyOutput(sameStep))syncMusic((step.ms-remaining(run))/1000)
  }catch(e){if(sameStep()){musicIssue=e.message;toast(e.message)}}
  if(sameStep())playerPanel()
}
// Refreshing status must never move playback. Only Start and an explicit audio
// action can transfer playback, and both wait for confirmation on that device.
async function probeOutput(current,activate){
  const probe=++deviceProbe
  const valid=()=>probe===deviceProbe&&current()
  deviceBusy=activate?'activating':'checking';deviceIssue='';displayReadiness()
  let listed=false
  try{
    const {list}=await spotify.discover(deviceId(),valid)
    if(!valid())return false
    let device=reselect(list);listed=true
    if(!device&&opening&&activate&&deviceId()){
      // A phone can briefly vanish from both Connect views as prep ends.
      await new Promise(resolve=>setTimeout(resolve,600))
      if(!valid())return false
      const refreshed=await spotify.discover(deviceId(),valid)
      if(!valid())return false
      device=reselect(refreshed.list)
    }
    if(!activate)return !!device?.active
    if(!device){
      if(speaker)throw new Error('The selected device is offline. Choose an available device under Play on.')
      if(devices.some(isPhone))throw new Error('Choose your phone under Play on before starting.')
      throw new Error('Open Spotify on your phone, play a song, then return and retry.')
    }
    if(!device.active){
      const active=await spotify.activate(device.id)
      if(!valid())return false
      setDevices(active)
    }
    if(device.id!==deviceId()||!listedOutput()?.active)throw new Error('Spotify hasn’t confirmed the selected device. Try again.')
    return true
  }catch(e){
    if(!valid())return false
    if(!listed){devices=[];deviceIssue=e.message}
    if(activate)throw e
    return false
  }finally{
    if(probe===deviceProbe){
      deviceBusy='';displayReadiness()
      if(view==='music'&&current())musicDialog()
    }
  }
}
function verifyOutput(current){return probeOutput(current,true)}
async function checkReadiness(){
  // A second refresh replaces a stale passive probe, never an explicit transfer.
  if(!connected()||checking||opening||deviceBusy==='activating'||document.hidden)return
  const epoch=refreshEpoch
  await probeOutput(()=>epoch===refreshEpoch&&connected(),false)
}
function filteredLists(val){
  return opt(val,'','None')+(val&&!listName(val)?opt(val,val,'Saved playlist'):'')+lists.map(v=>opt(val,v.id,v.name)).join('')
}
function openingTrack(){
  const block=draft?(edit<0?selected().blocks.length:edit):0
  const target=source?{blocks:[source]}:selected()
  const planned=compose(target,prefs,library,(musicSeed??state.seed)+7919*block)
  const row=planned.rows.find(r=>r.track||r.restTrack)
  return row?.track||row?.restTrack
}
function sampleList(){
  if(source?hasMusic(source):selected().blocks.some(hasMusic))return null
  return lists[0]
}
function shuffleMusic(){
  if(run||resumeSession)return
  if(!openingTrack())return toast('Choose a playlist with a suitable track first.')
  stopPreview()
  const first=openingTrack().uri
  if(source?.mode==='time')source.match=false
  for(let n=0;n<5;n++){
    musicSeed=rand()
    if(openingTrack()?.uri!==first)break
  }
  musicDialog()
}
function saveMusic(){
  stopPreview()
  if(run||resumeSession)return dismiss()
  if(musicSeed!==null)state.seed=musicSeed
  musicSeed=null
  if(draft&&source){
    draft=source;source=null;blockDialog()
  }else{
    if(source&&state.tab==='quick')state.quick.blocks[0]=source
    close();update();loadSelections()
  }
}
function musicDialog(page='music'){
  const editing=!!source&&!run&&!resumeSession
  const advanced=page==='range'||(view==='number'&&numberOrigin==='music')||!!$('#music-advanced')?.open
  if(view!=='music'&&view!=='number')musicSeed=null
  if(!connected()){
    const help='<details><summary>Connection settings</summary><div class="fields btop">'+
      field('Spotify app Client ID',textInput('client-id',spotify.clientId||CLIENT))+
      '<div class="note">The redirect URI in your <a target="_blank" rel="noopener noreferrer" href="https://developer.spotify.com/dashboard">Spotify dashboard</a> must match this address.</div>'+
      '<div class="line"><span id="setup-url">'+esc(spotify.redirect)+'</span>'+tiny('copy-url','copy','Copy address')+'</div></div></details>'
    modal('music','Music',readiness()+note('Connect Spotify on your phone before starting the timer. Playback control needs Premium.')+help,
      run?btn('close','Done','primary'):btn('connect',icon('spotify')+'Connect Spotify','primary'))
    return
  }
  const select=(key,label)=>field(label,'<select data-list="'+key+'">'+filteredLists(source.playlists[key])+'</select>')
  let body=devicePicker()
  if(editing){
    body+=select('roll','Round playlist')+select('rest','Rest playlist')
    if(source.playlists.rest){
      const device=listedOutput()
      const hint=device&&!canFade(device)?'Spotify can’t change the volume on this device. Rest music will play normally.':
        'Fades in and out over 2.5 seconds on supported Spotify devices.'
      body+='<div class="stack">'+toggle('fadeRest','Fade rest music',source.fadeRest!==false)+
        (source.fadeRest!==false?'<small>'+hint+'</small>':'')+'</div>'
    }
  }
  if(!run&&!resumeSession){
    const song=openingTrack(),sample=sampleList(),shown=song||library.get(sample?.id)?.[0]
    const title=shown?shown.name+(shown.artist?' · '+shown.artist:''):sample?'Sample from '+sample.name:''
    const status=libraryError?note(libraryError,'warn'):loading||pending.size?'<small>Loading music…</small>':
      title?'<div class="grouper">'+icon('music')+'<span class="grow"><small>'+(song?'First track':'Preview only')+'</small><span class="ellipsis">'+esc(title)+'</span></span></div>':
      editing&&hasMusic(source)?note('No track fits this plan. Check your playlists and song lengths.','warn'):
      '<small>'+(editing?'Choose a playlist':'Choose music in a class block')+' to include a song in the sound check.</small>'
    body+=status+'<div class="inline">'+btn('test-player',icon('sound')+(testing||checkTimer?'Stop test':'Sound check'),'default')+
      (song?btn('music-shuffle',icon('shuffle')+'Shuffle','default'):'')+'</div>'
    body+='<small id="sound-status" role="status">'+esc(testing?'Preparing audio…':checkTimer?'Testing for five seconds…':
      prefs.muted||!prefs.volume?'Timer cues are muted.':speaker?'Music plays on the selected device. The buzzer and voice play on this device.':
      'Tests the buzzer and voice'+(song||sample?' with five seconds of music.':'.'))+'</small>'
  }
  if(editing){
    const b=source
    const range=b.mode==='time'?toggle('match','Match songs to round length',b.match):
      '<div class="section">Round song length</div>'+step(b,'min')+step(b,'max')
    body+='<details id="music-advanced"'+(advanced?' open':'')+'><summary>Advanced</summary><div class="fields btop">'+
      select('intro','Opening round')+select('hype','Final round')+'<div class="stack">'+range+'</div>'+
      (hasMusic(b)?btn('clear-music','Turn music off','minimal'):'')+'</div></details>'
  }
  modal('music','Music',body,btn('music-done',editing?'Save music':'Done','primary'))
}
function loadTrackList(id){
  if(!id||library.has(id)||!connected())return Promise.resolve()
  if(pending.has(id))return pending.get(id)
  const epoch=refreshEpoch
  const job=spotify.tracks(id).then(tracks=>{if(epoch===refreshEpoch)library.set(id,tracks)})
    .catch(err=>{if(epoch===refreshEpoch)libraryError=err.message})
    .finally(()=>{if(epoch===refreshEpoch)pending.delete(id)})
  pending.set(id,job)
  return job
}
async function loadSelections(){
  if(!connected())return
  const epoch=refreshEpoch
  const ids=new Set(selected().blocks.flatMap(b=>Object.values(b.playlists)).filter(Boolean))
  if(source)Object.values(source.playlists).filter(Boolean).forEach(id=>ids.add(id))
  await Promise.all([...ids].map(loadTrackList))
  if(epoch!==refreshEpoch)return
  if(!run)update()
  if(view==='music')musicDialog()
}
async function refresh(reset=false){
  if(!connected())return
  const epoch=++refreshEpoch
  pending.clear();libraryError='';loading=true
  if(reset)library.clear()
  const devicesReady=checkReadiness()
  if(view==='music')musicDialog()
  const [listResult]=await Promise.allSettled([spotify.playlists(),devicesReady])
  if(epoch!==refreshEpoch)return
  if(listResult.status==='fulfilled')lists=listResult.value
  else libraryError=listResult.reason.message
  await loadSelections()
  if(epoch!==refreshEpoch)return
  loading=false;tools()
  if(view==='music')musicDialog()
  if(!run)update()
}
function stopPreview(){
  preview++
  const target=previewTarget
  previewTarget=''
  if(testing&&deviceBusy==='activating'&&!run)spotify.cancelPending()
  testing=false
  if(checkTimer){clearTimeout(checkTimer);checkTimer=0;if(!run)silence()}
  if(target&&connected())return spotify.pause(target).catch(()=>{})
}
async function testTrack(){
  if(run||resumeSession||view!=='music')return
  if(testing||checkTimer||previewTarget){await stopPreview();if(view==='music')musicDialog();return}
  if(loading||pending.size)return toast('Wait for your playlists to finish loading.')
  const audio=unlockSound()
  const attempt=++preview
  const currentTest=()=>attempt===preview&&!run&&view==='music'
  let song=openingTrack()
  const sample=sampleList(),volume=prefs.muted?0:prefs.volume
  testing=true;musicDialog()
  try{
    if(!song&&sample){
      await loadTrackList(sample.id)
      if(!currentTest())return
      song=library.get(sample.id)?.[0]
    }
    if(!volume&&!song)throw new Error('Unmute cues or choose a playlist to run a sound check.')
    if(song){
      if(!await verifyOutput(currentTest))return
      previewTarget=deviceId()
      await spotify.play(song,previewTarget,0,[],list=>{
        if(!currentTest())return
        const target=reselect(list)
        if(target)previewTarget=target.id
        return target
      })
    }
    const canRing=await audio
    if(!currentTest()){
      if(attempt===preview)await stopPreview()
      return
    }
    if(volume>0)cue('go',{volume,voice:true,text:'Round one. Roll.'})
    const target=previewTarget
    testing=false
    checkTimer=setTimeout(async()=>{
      checkTimer=0
      if(attempt!==preview)return
      let warning=''
      try{
        if(song){
          const s=await spotify.state()
          if(attempt===preview&&s?.deviceId===target&&s.track.uri===song.uri&&s.playing&&s.progressSec<12)await stopPreview()
        }
      }catch(e){warning=e.message}
      finally{
        if(attempt===preview)previewTarget=''
        if(view==='music'&&!checkTimer)musicDialog()
        if(warning&&currentTest())toast(warning)
      }
    },5000)
    musicDialog()
    if(!canRing&&volume)toast('Timer cues are unavailable. Check your browser audio settings.')
    else if(sample&&!song)toast('No playable preview in this playlist. Testing the buzzer and voice only.')
  }catch(e){
    if(attempt===preview){testing=false;previewTarget=''}
    if(currentTest()){musicDialog();toast(e.message)}
  }finally{
    if(attempt===preview)testing=false
  }
}
function summary(){
  const finish=run?finishAt(run):plan.deadline||Date.now()+(plan.total+plan.prep)*1000
  return icon('clock')+fmt(plan.total)+' total<i></i>'+(done?'Finished':plan.error?'Check time':(run?.paused?'Paused':'Ends '+clock(finish)))
}
function planView(){
  $('#stats').innerHTML=summary()
  $('#plan-content').hidden=!prefs.openPlan
  $('#plan-tab').setAttribute('aria-expanded',prefs.openPlan)
  if(!prefs.openPlan)return
  const musical=plan.rows.some(r=>r.track||r.restTrack)
  const trackLink=s=>s?'<a href="https://open.spotify.com/track/'+esc(s.id)+'" target="_blank" rel="noopener noreferrer" class="ellipsis">'+esc(s.name)+'</a>':''
  const warnings=plan.warnings.map(w=>note(w,'warn')).join('')
  const preview=musical&&!run?'<div class="plan-tools"><span class="muted">Playlist order</span>'+btn('shuffle',icon('shuffle')+'Shuffle','minimal')+'</div>':''
  $('#plan-content').innerHTML=preview+warnings+
    '<table><thead><tr><th>Round</th><th>Activity</th><th>'+(musical?'Track':'Elapsed')+'</th><th>Length</th><th>Rest</th></tr></thead><tbody>'+
    plan.rows.map((r,i)=>{
      const song=r.track?trackLink(r.track)+'<small class="ellipsis">'+esc(r.track.artist)+'</small>':'<span class="muted">—</span>'
      const extra=r.restTrack?'<small class="ellipsis">'+trackLink(r.restTrack)+'</small>':''
      const details=musical?song:'<span class="muted">'+fmt(r.offset)+'</span>'
      return '<tr data-round="'+i+'"><td>'+(i+1)+'</td><td><span class="ellipsis">'+esc(r.name)+'</span>'+
       (r.swap?'<small>Switch at '+fmt(r.sec/2)+'</small>':'')+
       (musical?'<small class="mobile-only">'+song+'</small>':'')+'</td><td>'+details+'</td><td>'+fmt(r.sec)+'</td><td>'+(r.rest?fmt(r.rest):'—')+extra+'</td></tr>'
    }).join('')+'</tbody></table>'
  highlight()
}
function highlight(){
  const index=done?plan.rows.length:current()?.at
  $$('#plan-content tr[data-round]').forEach(tr=>{
    const n=Number(tr.dataset.round)
    tr.classList.toggle('active',n===index)
    tr.classList.toggle('past',n<index)
  })
}
function timelineView(){
  let elapsed=0
  plan.rows.forEach(r=>{r.offset=elapsed;elapsed+=r.sec+r.rest})
  const size=plan.rows.length
  $('#progress').innerHTML='<b></b>'.repeat(Math.min(size,36))
  lastTick=''
  planView()
  if(!run){
    const relevant=selected().blocks.some(hasMusic)
    const msg=plan.error||(relevant&&libraryError?libraryError:'')||
      (relevant&&(loading||pending.size)?'Loading playlists…':'')||
      (plan.warnings.length&&!plan.rows.some(r=>r.track)?plan.warnings[0]:'')
    $('#notice').hidden=!msg
    $('#notice').innerHTML=msg?note(msg,plan.error?'warn':''):''
  }else $('#notice').hidden=true
}
function update(){
  persist()
  if(run){tools();return}
  plan=compose(selected(),prefs,library,state.seed)
  setup();timelineView();controls();paint()
}
function controls(){
  const main=$('#main-action'),jump=$('#jump'),live=!!run&&!done
  const change=prefs.adjust||30
  main.innerHTML=done?icon('check')+'Done':live&&!run.paused?icon('pause')+'Pause':icon('play')+(run?'Resume':'Start')
  if(waiting(run))main.innerHTML=icon('reset')+'Retry'
  if(checking||opening)main.textContent='Checking…'
  main.disabled=!!checking||!!opening||!!plan.error
  for(const name of ['less','extra','restart','jump','lock'])$('#'+name).disabled=waiting(run)
  stage.classList.toggle('live',live)
  stage.classList.toggle('complete',done)
  for(const name of ['less','extra','restart','lock'])$('#'+name).hidden=!live
  $('#less').textContent='−'+change+'s'
  $('#extra').textContent='+'+change+'s'
  const phase=current()?.type==='rest'?'rest':current()?.type==='prep'?'countdown':'round'
  $('#less').setAttribute('aria-label','Remove '+change+' seconds from '+phase)
  $('#extra').setAttribute('aria-label','Add '+change+' seconds to '+phase)
  $('#restart').setAttribute('aria-label','Restart '+phase)
  jump.classList.toggle('icon',!live)
  jump.hidden=done
  jump.innerHTML=live?'Skip'+icon('skip'):icon('reset')
  jump.setAttribute('aria-label',live?'Skip '+phase:'Reset setup')
  jump.title=jump.getAttribute('aria-label')
  clearTimeout(undoTimer)
  $('#undo').hidden=!canUndo(run)
  if(!$('#undo').hidden)undoTimer=setTimeout(()=>$('#undo').hidden=true,Math.max(0,run.undo.until-Date.now()))
}
function paint(now=Date.now()){
  const s=current(),r=activeRow()||plan.rows[done?plan.rows.length-1:0]
  if(!r)return
  const left=done?0:run?remaining(run,now)/1000:r.sec
  const at=done?plan.rows.length-1:s?.at||0
  const prep=s?.type==='prep',rest=s?.type==='rest',work=!prep&&!rest
  const tick=[Math.ceil(left),at,s?.type,run?.paused,!!opening,done].join('|')
  if(tick===lastTick)return
  lastTick=tick
  const role=work&&r.swap&&left<=r.sec/2
  const imminent=run&&!run.paused&&work&&left<=10
  const next=plan.rows[at+1]
  const label=kinds[r.kind][1]
  const phase=done?'Done':waiting(run)?'On hold':run?.paused?'Paused':prep?'Ready':rest?'Rest':label
  const n=rest?at+2:at+1
  let cueText='';let tag=true
  if(done){tag=false;cueText='Class complete'}
  else if(waiting(run)){tag=false;cueText=opening?'Checking Spotify…':'Check Spotify · Tap retry'}
  else if(prep)cueText=r.name+' · '+fmt(r.sec)
  else if(rest){tag=false;cueText=r.partners?'Switch partners':next.name+' · '+fmt(next.sec)}
  else if(r.instruction&&left>r.sec-6){tag=false;cueText=r.instruction}
  else if(r.kind==='shark'&&next?.block===r.block&&run&&left<=4){tag=false;cueText='Fresh partner'}
  else if(r.swap&&!role)cueText='Switch in '+fmt(left-r.sec/2)
  else if(r.swap&&role&&left>r.sec/2-6){tag=false;cueText='Switch roles'}
  else if(!next){tag=false;cueText='Final round'}
  else if(r.rest)cueText=fmt(r.rest)+' rest'
  else if(next.block!==r.block)cueText=next.name
  else cueText=r.kind==='shark'?'Fresh partner':'Round '+(at+2)
  board.dataset.phase=done?'done':run?.paused?'paused':prep?'prep':rest?'rest':imminent?'warning':['warmup','technique','recovery'].includes(r.kind)?'class':'roll'
  $('#phase').textContent=phase
  $('#counter').textContent=done?plan.rows.length+(plan.rows.length===1?' round':' rounds'):(rest?'Next ':'Round ')+n+' of '+plan.rows.length
  const text=fmt(left)
  $('#digits').classList.toggle('long',text.length>4)
  $('#digits').classList.toggle('longer',text.length>5)
  $('#digits').innerHTML=[...text].map(c=>c===':'?'<span class="colon"></span>':'<span>'+c+'</span>').join('')
  $('#clock').setAttribute('aria-label',text+' remaining')
  $('#next').innerHTML=(tag?'<small>Next</small>':'')+'<span class="ellipsis">'+esc(cueText)+'</span>'
  const bars=$$('#progress b')
  const currentIndex=Math.min(bars.length-1,Math.floor(at*bars.length/plan.rows.length))
  bars.forEach((bar,i)=>{
    const f=i<currentIndex||done?1:i>currentIndex?0:work&&run?Math.max(.12,1-left/r.sec):rest?1:1
    bar.style.setProperty('--progress',100*f+'%')
  })
  if(run&&$('#live-finish'))$('#live-finish').textContent=done?clock(now):clock(finishAt(run,now))
}


const checkpoint=()=>store.set('mat.v3.live',run&&!done?run:null)
const songForStep=()=>current()?.type==='rest'?activeRow()?.restTrack:current()?.type==='work'?activeRow()?.track:null
const canChangeSong=()=>!!songForStep()&&!run.paused&&activeRow().mode!=='song'
function musicControls(){
  if(!songForStep()||run.paused)return ''
  const playingNow=playing&&!musicPaused&&musicState?.playing!==false
  const symbol=playingNow?'pause':'play'
  const label=playingNow?'Pause music':musicPaused?'Resume music':'Play music'
  const buttons=canChangeSong()
    ?tiny('prev','prev','Previous song')+tiny('play-song',symbol,label)+tiny('skip-song','skip','Next song')
    :btn('play-song',icon(symbol)+label,'icon')
  return '<div class="transport">'+buttons+'</div>'
}
async function changeTrack(direction){
  if(!canChangeSong())return
  await spotify[direction](deviceId())
  setTimeout(poll,450)
}
function playerPanel(){
  const container=$('#now-playing')
  if(!container)return
  const s=musicState?.track||songForStep()
  container.innerHTML=btn('spotify',icon('spotify')+'<span class="grow"><span class="ellipsis">'+esc(s?.name||'Music')+'</span>'+
    (s?.artist?'<small class="ellipsis">'+esc(s.artist)+'</small>':'')+readiness()+'</span>'+icon('right'),'music-row')+
    musicControls()+
    (musicIssue?note(musicIssue,'warn')+(waiting(run)?'':btn('retry-song','Retry music','minimal')):'')
}
function summaryRows(stats){
  return '<div class="results">'+[['Rounds completed',stats.completed],['Work time',fmt(stats.work)],['Rest time',fmt(stats.rest)]]
    .map(([label,value])=>'<div class="live-row"><span>'+label+'</span><strong>'+value+'</strong></div>').join('')+'</div>'
}
function livePanel(){
  config.classList.remove('long')
  const s=current(),r=activeRow()
  if(done){
    config.innerHTML='<div class="row-head"><h2>Session complete</h2>'+icon('check')+'</div>'+summaryRows(totals(run))+
      '<div class="spacer"></div>'+btn('again',icon('reset')+'Run again','default big')
    return
  }
  const part=s.type==='prep'?'Get ready':s.type==='rest'?'Rest':r.name
  const end=waiting(run)?'Waiting for Spotify':'Ends at <strong id="live-finish">'+clock(finishAt(run))+'</strong>'
  config.innerHTML='<div class="row-head"><h2 class="ellipsis">'+esc(part)+'</h2><span class="end-label">'+end+'</span></div>'+
    '<div class="fields" id="now-playing"></div><div class="spacer"></div>'+btn('end',icon('flag')+'End session','danger big')
  playerPanel()
}
async function poll(){
  if(!run||done||run.paused||!playing||!connected()||!songForStep()||document.hidden||poll.busy||pendingPlay===musicVersion)return
  const version=musicVersion
  const valid=()=>run&&!done&&!run.paused&&playing&&version===musicVersion
  poll.busy=true
  try{
    const data=await spotify.state()
    if(!valid())return
    if(!data||data.deviceId!==deviceId()){
      if(!deviceBusy)await checkReadiness()
      if(!valid())return
      if(!deviceIssue&&!deviceBusy&&!listedOutput()?.active){
        restFade.end()
        musicIssue='Check Spotify on your selected device, then retry.'
        playing=false;musicState=null;playerPanel()
      }
      return
    }
    musicState=data
    if(!data.playing)restFade.end()
    if(data.playing){musicIssue='';playing=true}
    // Music transport can never rewind a live round. The schedule owns the clock.
    playerPanel()
  }catch(e){if(valid()){musicIssue=e.message;playerPanel()}}
  finally{poll.busy=false}
}
function command(task,starting=false){
  const version=++musicVersion
  if(starting)pendingPlay=version
  task.catch(e=>{
    if(run&&version===musicVersion&&!done){
      if(starting){playing=false;musicState=null;restFade.end()}
      musicIssue=e.message
      playerPanel()
      if(stage.classList.contains('focus'))toast(musicIssue)
      if(e.status===404)checkReadiness()
    }
  }).finally(()=>{if(pendingPlay===version)pendingPlay=null})
}
function stopMusic(){
  changeSong++
  if(opening){opening=false;spotify.cancelPending()}
  musicVersion++
  const wasPlaying=playing
  playing=false;musicState=null
  if(wasPlaying&&connected()){
    spotify.cancelPending()
    const stopped=spotify.pause(deviceId()).catch(()=>{})
    return Promise.all([stopped,restFade.end(stopped)])
  }
  return restFade.end()
}
function fadeDevice(){
  if(current()?.type!=='rest'||!songForStep()||document.hidden)return
  if(run.entry?.blocks[activeRow().block]?.fadeRest===false)return
  const device=listedOutput()
  if(canFade(device)&&device.active)return device
}
function armRestFade(device,fadeIn){
  const step=current()
  return restFade.begin(device,()=>{
    const left=remaining(run)
    return {elapsed:step.ms-left,left}
  },()=>current()===step&&!run.paused&&!musicPaused&&device.id===deviceId()&&connected()&&!document.hidden,fadeIn)
}
function resumeRestFade(step){
  const device=fadeDevice()
  if(device&&step===current()&&playing&&!run.paused&&!musicPaused)return armRestFade(device,false)
}
async function playCurrent(offset=0){
  const request=++changeSong,step=current(),id=deviceId()
  const valid=()=>request===changeSong&&step===current()&&id===deviceId()&&(!run.paused||waiting(run))
  const t=songForStep()
  const r=activeRow(),rest=current().type==='rest'
  const queue=plan.rows.slice(r.round).map(v=>rest?v.restTrack:v.track).filter(Boolean)
  if(!queue.length&&current().ms>t.sec*1000)queue.push(t)
  const device=fadeDevice()
  // Stop the old track before lowering or restoring the volume. Only music
  // waits for the device. The clock and the bell run at the scheduled time.
  const quiet=playing&&(restFade.adjusting||(device&&!offset))?spotify.pause(id).catch(()=>{}):null
  const restored=restFade.end(quiet)
  if(quiet||restored||device){
    playing=false
    await Promise.all([quiet,restored])
    if(!valid())return
    if(device)await armRestFade(device,!offset)
    if(!valid())return
  }
  playing=true
  return spotify.play(t,id,offset%t.sec,queue,reselect)
}
function syncMusic(offset=0){
  musicState=null;musicPaused=false;musicIssue=''
  if(!songForStep()||!connected()){stopMusic();return}
  command(playCurrent(offset),true)
}
// Keep the entire first round on the clock, including across reloads, until
// Spotify confirms playback. Later music failures never stop an active class.
async function openFirstRound(retry=false){
  if(!waiting(run)||opening)return
  const attempt=opening=Symbol()
  const valid=()=>opening===attempt&&waiting(run)
  const song=songForStep()
  let accepted=false
  musicIssue='';musicState=null;musicPaused=false
  checkpoint();controls();paint();highlight();livePanel()
  $('#announcer').textContent='Waiting for Spotify'
  try{
    if(!connected())throw new Error('End this session and reconnect Spotify before starting.')
    // For zero prep, Start has just checked the device. After a countdown,
    // the selected iPhone may have a new ID or have fallen asleep.
    if((retry||plan.prep)&&!await verifyOutput(valid))return
    if(!valid())return
    if(song){
      const data=retry?await spotify.state(valid):null
      if(!valid())return
      if(matchesPlayback(data,deviceId(),song.uri)){
        playing=true;musicState=data
      }else{
        await playCurrent()
        if(!valid())return
        accepted=true
        const confirmed=await spotify.confirmPlayback(deviceId(),song,valid)
        if(!valid())return
        musicState=confirmed
      }
    }
    opening=false
    releaseStart(run)
    enter(true)
  }catch(e){
    if(!valid())return
    // A successful write with no status yet may still need a pause on End.
    playing=accepted;musicIssue=e.message
    $('#announcer').textContent='Round one is waiting. '+musicIssue
    setLock(false)
  }finally{
    if(valid()){
      opening=false
      controls();paint();livePanel();showFocusControls()
    }
  }
}
async function retryMusic(){
  if(!run||done||!songForStep())return
  if(run.paused)return toast('Resume the timer first.')
  const version=++musicVersion
  const valid=()=>version===musicVersion&&run&&!done&&!run.paused
  try{
    if(!await verifyOutput(valid)||!valid())return
    const data=await spotify.state(valid)
    if(!valid())return
    if(matchesPlayback(data,deviceId(),songForStep().uri)){
      musicState=data;musicPaused=false;musicIssue='';playing=true
    }else syncMusic((current().ms-remaining(run))/1000)
    playerPanel()
  }catch(e){if(valid()){musicIssue=e.message;playerPanel()}}
}
function enter(alreadyPlaying=false){
  if(!run)return
  if(waiting(run))return openFirstRound()
  if(!current()){
    done=true;run.paused=false;stopPreview();stopMusic();wake(false);ring('done')
    setLock(false)
    if(stage.classList.contains('focus'))exitFocus()
    presets.record(run.entry||sessionEntry(),run,totals(run),true)
    $('#announcer').textContent='Class complete'
    if(sheet.open)close()
  }else{
    const s=current(),r=activeRow()
    if(!run.paused){
      const drift=Math.max(0,s.ms-remaining(run))
      if(s.type!=='prep'&&previewTarget){
        if(songForStep()){preview++;previewTarget=''}
        else stopPreview()
      }
      if(!alreadyPlaying)syncMusic(drift<1000?0:drift/1000)
      if(s.type==='prep')ring('ready')
      else if(s.type==='rest')ring('end',r.partners?'Rest. Switch partners.':'Rest')
      else if(r.kind==='shark'&&r.number>1)ring('switch','Fresh partner')
      else ring('go',r.instruction||(r.name===kinds[r.kind][0]?kinds[r.kind][1]:r.name))
    }
    $('#announcer').textContent=(s.type==='prep'?'Ready':s.type==='rest'?'Rest':r.name)+', round '+r.round+' of '+plan.rows.length
  }
  checkpoint();lastTick='';controls();paint();highlight();livePanel()
  $('#stats').innerHTML=summary()
  if(done)showFocusControls()
}
function tick(){
  const now=Date.now()
  if(!run){
    if(now-lastElapsed>1000){
      lastElapsed=now
      if(!sheet.open&&state.tab==='quick'&&quick().mode==='fit'&&quick().by==='end'){
        if(now-(tick.replanned||0)>10000){
          tick.replanned=now
          plan=compose(selected(),prefs,library,state.seed,now);timelineView();controls();paint(now)
        }
      }
      $('#stats').innerHTML=summary()
    }
    return
  }
  if(done)return
  const prev=run.i;advance(run,now)
  if(prev!==run.i){enter();return}
  if(run.paused)return
  const s=current(),left=remaining(run,now)/1000,full=s.ms/1000
  if(s.type==='rest'&&playing&&!musicPaused)restFade.tick()
  const fire=(key,at,sound=key,text)=>{
    if(run.flags.includes(key)||left>at)return
    run.flags.push(key)
    if(left>at-.95)ring(sound,text)
  }
  if(s.type==='work'){
    if(activeRow().swap)fire('half',full/2,'switch','Switch roles')
    else if(prefs.half&&full>=120)fire('half',full/2)
    if(prefs.w60&&full>75&&(!run.flags.includes('half')||Math.abs(full/2-60)>2))fire('minute',60)
    if(prefs.w30&&full>40&&!(activeRow().swap&&Math.abs(full/2-30)<1))fire('thirty',30)
    if(prefs.w10&&full>15&&!(activeRow().swap&&Math.abs(full/2-10)<1))fire('ten',10)
  }else if(prefs.cd)for(const sec of [3,2,1])fire('tick'+sec,sec,'tick')
  paint(now)
}
async function start(){
  if(run||checking)return
  $('#toast').hidden=true
  if(!connected()){spotifyDialog();return}
  if(!resumeSession&&selected().blocks.some(hasMusic)&&(loading||pending.size))return toast('Playlists are still loading. Try again in a moment.')
  if(!resumeSession&&plan.error){toast(plan.error);update();return}
  const audio=unlockSound()
  const attempt=checking=Symbol()
  const pendingStart=()=>checking===attempt&&!run&&!sheet.open&&!document.hidden
  controls()
  try{
    if(!await verifyOutput(pendingStart))return
  }catch(e){
    if(pendingStart()){tools();spotifyDialog();toast(e.message)}
    return
  }finally{
    if(checking===attempt){checking=false;controls()}
  }
  // Time spent waiting for Spotify must never eat into prep or the first round.
  const now=Date.now()
  const restoring=!!resumeSession
  if(resumeSession){
    advance(resumeSession,now)
    if(resumeSession.i>=resumeSession.steps.length){resetRun();toast('This session has finished.');return}
    run=resumeSession;resumeSession=null
  }else{
    if(state.tab==='quick'&&quick().by==='end'&&quick().mode==='fit')plan=compose(selected(),prefs,library,state.seed,now)
    if(plan.error){toast(plan.error);update();return}
    run=begin(copy(plan),now,!!(plan.prep||plan.rows[0]?.track));run.entry=sessionEntry()
  }
  audio.then(ok=>{if(!ok&&!prefs.muted)toast('Timer cues are unavailable. Tap the sound control to try again.')})
  wake(true)
  plan=run.plan
  run.speaker=speaker
  document.body.classList.add('running');timelineView();setup()
  if(restoring&&waiting(run))openFirstRound(true)
  else enter()
  if(matchMedia('(max-height: 540px) and (orientation: landscape)').matches&&!stage.classList.contains('focus'))focusTimerOn()
  if(!stage.classList.contains('focus'))window.scrollTo({top:0,behavior:'instant'})
}
function primary(){
  if(done){resetRun();return}
  if(!run){if(!savedOpen)return start();return}
  tick();if(done)return
  if(waiting(run)){unlockSound();return openFirstRound(true)}
  const before=run.i
  pause(run)
  if(before!==run.i){enter();return}
  if(run.paused){
    silence()
    changeSong++
    const stopped=playing&&!musicPaused&&connected()?spotify.pause(deviceId()):null
    if(stopped)command(stopped)
    restFade.end(stopped)
  }else{
    unlockSound();wake(true)
    if(playing&&!musicPaused&&connected()){
      const step=current()
      command(spotify.resume(deviceId(),reselect).then(()=>resumeRestFade(step)),true)
    }
    else if(!playing&&songForStep())syncMusic((current().ms-remaining(run))/1000)
  }
  checkpoint();controls();paint();livePanel();$('#stats').innerHTML=summary()
}
function resetRun(){
  setLock(false)
  const stopped=run||resumeSession
  if(stopped&&!done){
    const stats=totals(stopped)
    if(stats.work+stats.rest>0)presets.record(stopped.entry||sessionEntry(),stopped,stats,false)
  }
  if(stage.classList.contains('focus'))exitFocus()
  close();silence();wake(false);stopPreview();stopMusic();run=null;resumeSession=null;done=false;checkpoint()
  speaker=null
  document.body.classList.remove('running')
  state.seed=rand();update();checkUpdates()
}
function setLock(on){
  cancelHold()
  locked=on
  $('#screen-lock').hidden=!on
  for(const el of [$('main'),$('.mast')])el.inert=on
  document.body.classList.toggle('locked',on)
  if(on){
    $('#toast').hidden=true
    $('#unlock').focus({preventScroll:true})
    if(stage.classList.contains('focus'))stage.classList.add('hide-controls')
  }else if(run)showFocusControls()
}
function cancelHold(){
  clearTimeout(holdTimer)
  $('#unlock').classList.remove('holding')
}
function holdUnlock(e){
  if(!locked||e.repeat||e.button>0)return
  e.preventDefault()
  cancelHold()
  $('#unlock').classList.add('holding')
  holdTimer=setTimeout(()=>setLock(false),1000)
}
$('#unlock').addEventListener('pointerdown',holdUnlock)
$('#unlock').addEventListener('contextmenu',e=>e.preventDefault())
$('#unlock').addEventListener('keydown',e=>{if(e.code==='Space'||e.key==='Enter')holdUnlock(e)})
for(const event of ['pointerup','pointercancel','pointerleave','keyup','blur'])$('#unlock').addEventListener(event,cancelHold)
window.addEventListener('blur',cancelHold)
function showFocusControls(){
  if(locked)return
  clearTimeout(focusTimer);stage.classList.remove('hide-controls')
  if(stage.classList.contains('focus')&&!done&&!run?.paused)focusTimer=setTimeout(()=>{
    if(stage.contains(document.activeElement))document.activeElement.blur()
    stage.classList.add('hide-controls')
  },3600)
}
function focusTimerOn(){
  stage.classList.add('focus')
  $('#expand').innerHTML=icon('shrink');$('#expand').setAttribute('aria-label','Exit full screen')
  if(!document.fullscreenElement)document.documentElement.requestFullscreen?.().catch(()=>{})
  showFocusControls()
}
function exitFocus(){
  clearTimeout(focusTimer);stage.classList.remove('focus','hide-controls')
  $('#expand').innerHTML=icon('expand');$('#expand').setAttribute('aria-label','Full screen')
  if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{})
}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)exitFocus()})
board.addEventListener('click',()=>{if(stage.classList.contains('focus'))showFocusControls()})
function restore(){
  const saved=store.get('mat.v3.live',null)
  if(!saved?.steps?.length||!saved?.plan?.rows?.length||Date.now()-saved.origin>24*3600*1000)return
  advance(saved)
  if(saved.i>=saved.steps.length){presets.record(saved.entry||sessionEntry(),saved,totals(saved),true);checkpoint();return}
  resumeSession=saved;speaker=saved.speaker||null
  restoreDialog()
}
function restoreDialog(){
  const saved=resumeSession
  modal('restore','Resume '+saved.plan.name+'?',note('Round '+(saved.steps[saved.i].at+1)+' of '+saved.plan.rows.length+' · '+fmt(remaining(saved)/1000)+' remaining. '+(saved.paused?'The timer was paused.':'The clock has kept running.')),btn('restore','Return to session','primary')+btn('stop','End session','danger'))
}


function shuffle(){
  state.seed=rand()
  selected().blocks.forEach(b=>{if(b.mode==='time'&&hasMusic(b))b.match=false})
  update()
}
function editMusic(page='music'){
  if(!draft)source=copy(quick())
  else source=copy(draft)
  musicDialog(page)
}
function preferenceChange(key,value){
  if(key==='whole')(draft||quick()).finish=value?'song':'exact'
  else if(key==='swap'||key==='partners')(draft||quick())[key]=value
  else if(key==='match'||key==='fadeRest'){source[key]=value;stopPreview();musicDialog();return}
  else prefs[key]=value
  if(draft||view==='music')return
  update()
}
function changeStep(action){
  if(!run||done||locked)return
  const index=run.i
  tick()
  if(done||index!==run.i)return
  if(action==='skip'){skip(run);enter();return}
  if(action==='restart'){
    if(restartStep(run)&&run.paused)stopMusic()
    enter();return
  }
  if(!adjustTime(run,action*(prefs.adjust||30)*1000)){
    if(index!==run.i)enter()
    else toast(action>0?'The selected finish time is locked.':'At least one second must remain.')
    return
  }
  checkpoint();timelineView();controls();paint();livePanel()
}
function undoJump(){
  if(!run||!undoSkip(run))return
  if(opening)stopMusic()
  if(done){
    state.history=state.history.filter(item=>item.origin!==run.origin)
    persist();done=false;wake(true)
  }
  if(run.paused)stopMusic()
  silence();enter()
}
function savedSetup(){
  return state.saved.find(s=>s.tab===state.tab&&s.name===selected().name)
}
function resetSetup(blankSetup=false){
  const original=!blankSetup&&savedSetup()
  state[state.tab]=original?copy(original):neutral(state.tab)
  state.seed=original?.seed??rand()
  close();update();loadSelections()
}
function sessionEntry(){
  const {name,icon,blocks}=selected()
  return {name,icon,blocks:copy(blocks),tab:state.tab,seed:state.seed}
}
function loadEntry(entry,repeat=false){
  if(!entry||run)return
  const {tab,name,blocks,icon}=entry
  savedOpen=false;state.tab=tab
  state[tab]={name,blocks:copy(blocks),icon}
  state.seed=entry.seed??rand()
  close();update()
  window.scrollTo({top:0,behavior:'instant'})
  const target=selected()
  const loadingSelection=loadSelections()
  if(repeat){
    unlockSound()
    return loadingSelection.then(()=>{if(!savedOpen&&!run&&selected()===target&&!sheet.open)return start()})
  }
}
const presets=createLibrary({state,selected,modal,btn,tiny,icon,esc,note,fmt,close,toast,persist,load:loadEntry,render:update})
const actions={
  ...presets.actions,
  'repeat-last':()=>loadEntry(presets.latest(),true),
  mode:v=>{
    if(run)return
    savedOpen=v==='saved'
    if(!savedOpen)state.tab=v
    update();if(!savedOpen)loadSelections()
    window.scrollTo({top:0,behavior:'instant'})
  },
  close:dismiss,
  tab:(v,b)=>{
    if(b.dataset.key==='adjust'){
      prefs.adjust=Number(v);persist();settings();controls();return
    }
    const item=draft||quick()
    item[b.dataset.key]=v
    if(draft)blockDialog()
    else update()
  },
  add:()=>{edit=-1;draft=blank({count:1,rest:0});blockDialog()},
  edit:v=>{edit=+v;draft=copy(state.builder.blocks[edit]);blockDialog()},
  'block-done':()=>saveBlock(),duplicate:()=>saveBlock('duplicate'),remove:()=>saveBlock('remove'),move:v=>saveBlock(+v),
  step:(v,b)=>{
    const k=b.dataset.key, val=k==='prep'?prefs[k]:(view==='range'||view==='music'?source:draft||quick())[k]
    const [,step,min,max]=stepSpec[k]
    const amount=k==='rest'&&val===-1?0:Math.max(min,Math.min(max,val+step*Number(v)))
    setNumber(k,amount)
    const replacement=document.querySelector((sheet.open?'#sheet ':'#config ')+'[data-key="'+k+'"][data-value="'+v+'"]')
    replacement?.focus({preventScroll:true})
  },
  number:k=>{
    numberDialog(k)
  },
  'number-done':()=>{
    const n=$('#number-a').valueAsNumber,s=$('#number-b')?.valueAsNumber??0
    if(!Number.isInteger(n)||n<0||s<0||s>59||!Number.isInteger(s))return toast('Use whole numbers and 0 to 59 seconds.')
    setNumber(numberKey,numberKey==='count'?n:n*60+s)
  },
  'set-value':v=>setNumber(numberKey,+v),
  settings:()=>settings(),
  test:()=>{unlockSound();cue('test',{volume:prefs.volume,voice:prefs.voice})},
  audio:()=>{
    prefs.muted=!prefs.muted
    if(!prefs.muted){if(!prefs.volume)prefs.volume=.8;unlockSound();ring('test')}
    else silence()
    tools();persist();toast(prefs.muted?'Timer cues muted':'Timer cues on')
  },
  spotify:()=>{if(run||state.tab==='builder')spotifyDialog();else editMusic()},
  connect:()=>{
    if(run)return toast('Connect Spotify between sessions.')
    persist()
    store.set('mat.v3.draft',draft?{edit,draft}:null)
    return spotify.login($('#client-id')?.value||spotify.clientId||CLIENT)
  },
  'copy-url':async()=>{await navigator.clipboard.writeText(spotify.redirect);toast('Address copied.')},
  refresh:()=>refresh(true),'test-player':()=>run?toast('Test playback between sessions.'):testTrack(),
  disconnect:async()=>{
    await stopPreview()
    spotify.disconnect();refreshEpoch++;pending.clear();library.clear();lists=[];devices=[];libraryError='';loading=false
    speaker=null;delete prefs.phone;delete prefs.device;delete prefs.deviceName;persist()
    close();update();toast('Spotify disconnected.')
  },
  music:()=>editMusic(),range:()=>editMusic('range'),
  'music-shuffle':shuffleMusic,
  'clear-music':()=>{stopPreview();source.playlists=blank().playlists;actions['music-done']()},
  'music-done':saveMusic,
  retry:()=>loadSelections(),
  'retry-song':retryMusic,
  // Song navigation never changes the interval, including its rest fade.
  prev:()=>changeTrack('previous'),
  'skip-song':()=>changeTrack('next'),
  'play-song':async()=>{
    const step=current()
    if(playing&&!musicPaused&&musicState?.playing!==false){
      const stopped=spotify.pause(deviceId())
      restFade.end(stopped)
      await stopped
      if(step!==current())return
      musicPaused=true
    }else{
      if(!playing&&songForStep())return retryMusic()
      else await spotify.resume(deviceId(),reselect)
      if(step!==current())return
      musicPaused=false;playing=true
      if(musicState)musicState.playing=true
      resumeRestFade(step)
    }
    playerPanel();setTimeout(poll,450)
  },
  plan:()=>{prefs.openPlan=!prefs.openPlan;persist();planView()},
  shuffle,play:primary,
  extra:()=>changeStep(1),less:()=>changeStep(-1),
  restart:()=>changeStep('restart'),undo:undoJump,lock:()=>{if(run&&!done)setLock(true)},
  jump:()=>{
    if(run)return changeStep('skip')
    const original=savedSetup(),kind=state.tab==='quick'?'timer':'class'
    modal('reset','Reset setup?',note(original?'Reload '+original.name+' or start a new '+kind+'. Unsaved changes will be lost.':
      'Clear these settings and start a new '+kind+'? Saved presets will stay.'),
      (original?btn('reset-setup','Reload preset','primary'):'')+btn('new-setup','New '+kind,original?'default':'primary')+btn('close','Cancel','default'))
  },
  'reset-setup':()=>resetSetup(),'new-setup':()=>resetSetup(true),
  expand:()=>stage.classList.contains('focus')?exitFocus():focusTimerOn(),
  end:()=>modal('end','End this session?',summaryRows(totals(run)),btn('stop','End session','danger')+btn('close','Keep going','default')),
  stop:resetRun,again:()=>{resetRun();start()},
  restore:()=>{close();return start()}
}
document.addEventListener('click',async ev=>{
  const b=ev.target.closest('button[data-act]')
  if(!b||b.disabled||locked)return
  if(!sheet.open)$('#toast').hidden=true
  if(checking&&b.dataset.act!=='play'){checking=false;spotify.cancelPending();controls()}
  try{await actions[b.dataset.act]?.(b.dataset.value,b)}
  catch(e){toast(e.message)}
  if(stage.classList.contains('focus'))showFocusControls()
})
document.addEventListener('input',e=>{
  const t=e.target
  if(t.id==='block-name')draft.name=t.value
  if(t.id==='block-cue')draft.instruction=t.value
  if(t.id==='volume'){prefs.volume=+t.value/100;prefs.muted=prefs.volume===0;persist();tools()}
})
document.addEventListener('change',e=>{
  const t=e.target
  if(t.dataset.toggle)preferenceChange(t.dataset.toggle,t.checked)
  if(t.id==='end-time'&&t.value){quick().end=t.value;update()}
  if(t.id==='activity'){
    if(draft.name===kinds[draft.kind][0])draft.name=kinds[t.value][0]
    draft.kind=t.value;blockDialog()
  }
  if(t.id==='device')selectDevice(t.value)
  if(t.dataset.list){
    stopPreview()
    source.playlists[t.dataset.list]=t.value;libraryError=''
    loadSelections();musicDialog()
  }
})
document.addEventListener('keydown',e=>{
  if(locked)return
  if(e.key==='Enter'&&view==='number'){e.preventDefault();actions['number-done']();return}
  if(e.key==='Enter'&&view==='save'&&e.target.id==='preset-name'){e.preventDefault();actions['save-now']();return}
  if(sheet.open||e.target.matches('input,select,textarea')||e.repeat||e.metaKey||e.ctrlKey||e.altKey)return
  if(e.key==='Escape'&&stage.classList.contains('focus'))exitFocus()
  if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();primary()}
})
async function checkUpdates(){
  if(run||checking||sheet.open||typeof BUILD==='undefined'||BUILD.startsWith('__'))return
  try{
    const res=await fetch('./?u='+Date.now(),{cache:'no-store'})
    const next=(await res.text()).match(/const BUILD = '([a-f0-9]+)'/)?.[1]
    if(next&&next!==BUILD&&!run&&!checking&&!sheet.open&&sessionStorage.getItem('mt.up')!==next){
      sessionStorage.setItem('mt.up',next)
      location.replace(spotify.redirect+'?v='+next)
    }
  }catch{}
}
async function boot(){
  $$('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
  update()
  restore()
  setInterval(tick,100)
  setInterval(poll,6000)
  setInterval(()=>{if(!run&&!sheet.open&&!savedOpen&&!deviceBusy)checkReadiness()},45000)
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){restFade.end();return}
    const step=current()
    tick()
    if(!run){checkUpdates();checkReadiness()}
    else resumeRestFade(step)
  })
  window.addEventListener('pagehide',()=>restFade.end())
  window.addEventListener('online',()=>{if(!run)refresh()})
  try{
    const back=await spotify.callback()
    if(back&&!run&&!resumeSession){
      const recovery=store.get('mat.v3.draft',null)
      if(recovery){edit=recovery.edit;draft=recovery.draft;store.set('mat.v3.draft',null)}
      if(draft||state.tab==='quick')editMusic()
      else spotifyDialog()
    }
    await refresh()
  }catch(e){tools();toast(e.message)}
  if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js',{scope:'./',updateViaCache:'none'}).catch(()=>{})
  setTimeout(checkUpdates,2000)
}
boot()
