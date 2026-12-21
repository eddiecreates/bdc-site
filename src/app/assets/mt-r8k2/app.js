import {icon} from './icons.js'
import {kinds,blank,preset,starterClasses,starterTimers,fmt,clock,hasMusic,total,compose,begin,remaining,finishAt,advance,pause,skip,addTime} from './session.js'
import {spotify,isPhone,choosePhone} from './spotify.js?v=3.0.2'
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
const launch=starterTimers()[0]
if(old.rounds)launch.blocks[0]=blank({mode:({fixed:'time',song:'song',class:'fit'})[old.mode]||'time',count:old.rounds,work:old.roll,
  rest:old.rest,target:(old.cls||26)*60,end:old.end||'20:30',by:old.by==='end'?'end':'length',playlists:legacy,match:old.fit!==false,partners:old.sw!==false})
const state=store.get('mat.v3.setup',{
  tab:'quick',quick:launch,builder:starterClasses()[0],seed:rand(),saved:[],
  prefs:{prep:old.prep??10,half:old.half!==false,w60:old.w60!==false,w30:old.w30!==false,w10:old.w10!==false,cd:old.cd!==false,
    voice:false,volume:0.8,muted:false,device:'',deviceName:old.dev||'',openPlan:true}
})
const prefs=state.prefs
const selected=()=>state[state.tab]
const quick=()=>state.quick.blocks[0]
const persist=()=>store.set('mat.v3.setup',state)
const catalog=()=>state.tab==='quick'?starterTimers():starterClasses()
let run=null,plan=null,done=false,view='',draft=null,edit=-1,source=null,toastTimer,focusTimer
let lists=[],devices=[],library=new Map(),pending=new Map(),loading=false,libraryError='',refreshEpoch=0
let speaker=null,checking=false,preview=0,previewTarget='',musicVersion=0,resumeSession=null
const output=()=>speaker||prefs.phone
const deviceId=()=>output()?.id
const listedOutput=()=>devices.find(d=>d.id===deviceId()&&(speaker||isPhone(d)))
let lastTick='',lastElapsed=0,playing=false,musicState=null,musicIssue='',musicPaused=false
const sheet=$('#sheet'),config=$('#config'),stage=$('#stage'),board=$('#board')
const current=()=>run?.steps[run.i]
const activeRow=()=>run?.plan.rows[current()?.at]||null
const soundOptions=text=>({volume:prefs.muted?0:prefs.volume,voice:prefs.voice,text})
const ring=(key,text)=>cue(key,soundOptions(text))
const connected=()=>spotify.connected
const listName=id=>lists.find(x=>x.id===id)?.name||''
const tools=()=> {
  $('#sound').innerHTML=icon(prefs.muted?'mute':'sound')
  $('#sound').setAttribute('aria-label',prefs.muted?'Unmute cues':'Mute cues')
  $('#connect').classList.toggle('on',connected())
  $('#account').textContent=connected()?'Spotify connected':'Connect Spotify'
  $('#connect').setAttribute('aria-label',$('#account').textContent)
}
const tiny=(act,k,title,v='')=>'<button class="icon" data-act="'+act+'" data-value="'+v+'" aria-label="'+esc(title)+'" title="'+esc(title)+'">'+icon(k)+'</button>'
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
  if(view==='spotify'&&resumeSession){restoreDialog();return}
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
function musicSummary(b){
  if(!hasMusic(b))return 'Off'
  if(!connected())return 'Reconnect'
  return listName(b.playlists.roll)||'Playlists'
}
function fields(b,isBlock=false){
  const byEnd=b.mode==='fit'&&b.by==='end'
  return tabs('mode',{time:'Time',song:'Song',fit:'Fit to time'},b.mode)+
    (b.mode==='fit'&&!isBlock?tabs('by',{length:'Duration',end:'End time'},b.by):'')+
    '<div class="stack">'+(byEnd?'<label class="row">Finish at<input type="time" id="end-time" value="'+esc(b.end)+'"></label>':
      step(b,b.mode==='fit'?'target':'count'))+
    (b.mode==='time'?step(b,'work'):b.mode==='fit'&&!b.playlists.roll?step(b,'work','Ideal round'):menuRow('range','Song length',fmt(b.min)+' – '+fmt(b.max)))+
    (b.mode==='fit'||b.count>1?step(b,'rest'):'')+
    menuRow('music','Music',musicSummary(b),'music')+
    (b.mode==='fit'&&b.playlists.roll?toggle('whole','Finish the last song',b.finish==='song'):'')+
    ((isBlock||b.kind==='drill')?toggle('swap','Switch roles halfway',b.swap):'')+
    (isBlock?toggle('partners','Switch partners at rest',b.partners):'')+
    '</div>'
}
function setup(){
  tools()
  document.querySelectorAll('nav button').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.value===state.tab);b.disabled=!!run})
  if(run){livePanel();return}
  const build=state.tab==='builder',set=selected()
  config.classList.toggle('long',build||quick().mode==='fit'||quick().kind==='drill')
  config.innerHTML='<div class="row-head"><h2>'+(build?'Class builder':'Session setup')+'</h2>'+btn('save',icon('save')+'Save','minimal')+'</div>'+
    btn('presets',icon(build?'blocks':'belt')+'<span class="grow ellipsis">'+esc(set.name)+'</span>'+icon('chevron'),'preset')+
    (build?
      '<div class="block-list">'+set.blocks.map((b,i)=>'<div class="block">'+btn('edit','<span class="index">'+(i+1)+'</span><span class="grow ellipsis">'+esc(b.name)+'<small class="ellipsis">'+esc(describe(b))+'</small></span>'+icon('edit'),'choice',i)+'</div>').join('')+'</div>'+
      btn('add',icon('plus')+'Add block','default big'):
      fields(quick()))
}
function savedDialog(){
  const build=state.tab==='builder'
  const option=(item,id)=>{
    const text=build?item.blocks.length+' blocks · '+fmt(compose(item,prefs,library,state.seed).total):describe(item.blocks[0])
    return '<div class="grouper">'+btn('preset','<span class="grow ellipsis">'+esc(item.name)+'<small>'+esc(text)+'</small></span>'+(selected().name===item.name?icon('check'):''),'choice',id)+
      (id.startsWith('s')?tiny('delete-preset','bin','Delete '+item.name,id):'')+'</div>'
  }
  const saved=state.saved.map((item,i)=>item.tab===state.tab?option(item,'s'+i):'').join('')
  modal('presets',build?'Class templates':'Training presets',(saved?'<div class="section">Saved on this device</div><div>'+saved+'</div>':'')+
    '<div class="section">'+(build?'Classes':'Timers')+'</div><div>'+catalog().map((item,i)=>option(item,'b'+i)).join('')+'</div>',
    build?btn('new',icon('plus')+'New class','primary'):'')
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
  modal('settings','Timer settings','<div class="stack">'+step(prefs,'prep')+toggle('voice','Spoken instructions',prefs.voice)+toggle('cd','3–2–1 countdown',prefs.cd)+'</div>'+
    '<div class="section">Round warnings</div><div class="stack">'+toggle('half','Halfway',prefs.half)+toggle('w60','1 minute left',prefs.w60)+toggle('w30','30 seconds left',prefs.w30)+toggle('w10','10 seconds left',prefs.w10)+
    (state.tab==='quick'?toggle('partners','Switch partners at rest',quick().partners)+toggle('swap','Switch roles halfway',quick().swap):'')+'</div>'+
    field('Cue volume','<input type="range" id="volume" min="0" max="100" value="'+Math.round(prefs.volume*100)+'">')+
    btn('test',icon('sound')+'Test cues','default')+
    '<div class="section">Playback</div>'+menuRow('spotify','Spotify',connected()?'Connected':'Connect','spotify')+
    note('Spotify must confirm your phone or a device you choose before you start. Once the timer starts, it keeps time if your connection drops.'),btn('close','Done','primary'))
}

function spotifyDialog(){
  const uri=spotify.redirect
  const help='<details><summary>Connection settings</summary><div class="fields btop">'+
    field('Spotify app Client ID',textInput('client-id',spotify.clientId||CLIENT))+
    '<div class="note">The redirect URI in your <a target="_blank" rel="noopener noreferrer" href="https://developer.spotify.com/dashboard">Spotify dashboard</a> must match this address.</div>'+
    '<div class="line"><span id="setup-url">'+esc(uri)+'</span>'+tiny('copy-url','copy','Copy address')+'</div></div></details>'
  if(!connected()){
    modal('spotify','Connect Spotify',note('Connect Spotify on your phone before starting the timer. Playback control needs Premium.')+help,
    btn('connect',icon('spotify')+'Connect Spotify','primary'))
    return
  }
  modal('spotify','Spotify',devicePicker()+
    (loading?note('Checking your devices and playlists…'):libraryError?note(libraryError,'warn'):'')+
    btn('refresh',icon('reset')+'Refresh playlists and devices','default')+
    (!run&&!resumeSession?btn('test-player',icon('play')+'Play test track','default'):'')+
    (state.tab==='quick'&&!run&&!resumeSession?btn('music',icon('music')+'Choose music','default'):'')+
    (!run&&!resumeSession?btn('disconnect','Disconnect Spotify','text-red'):''),btn('close','Done','primary'))
}
function setDevices(list){
  devices=list
  // Carry over an earlier choice only if it is a confirmed phone.
  const legacy=devices.find(d=>d.id===prefs.device)
  const previous=legacy?(isPhone(legacy)?legacy:null):prefs.deviceName?{name:prefs.deviceName}:null
  const phone=choosePhone(devices,prefs.phone||previous)
  if(phone&&(prefs.phone?.id!==phone.id||prefs.phone.name!==phone.name)){
    prefs.phone={id:phone.id,name:phone.name}
    persist()
  }
}
function devicePicker(){
  const id=deviceId()||'',phones=devices.filter(isPhone)
  const available=!!listedOutput()
  const choices=[...phones,...devices.filter(d=>!isPhone(d))]
  let options=''
  if(!prefs.phone)options+=opt(id,'',phones.length?'Choose your phone':'My phone · offline')
  if(!available&&id)options+=opt(id,id,output().name+' · offline')
  options+=choices.map(d=>opt(id,d.id,d.name+(isPhone(d)?'':' · this session')+(d.active?' · active':''))).join('')
  const hint=speaker?'This device is selected for one session. The next session uses your phone.':
    available?'Your phone is the default. Other devices apply to one session only.':
    phones.length?'Choose your phone above. Mat Timer will remember it.':'Open Spotify on your phone, play a song, then refresh here.'
  return field('Play on','<select id="device">'+options+'</select>')+note(hint)
}
function selectDevice(id){
  const d=devices.find(item=>item.id===id)
  if(id&&!d)return
  const changed=id!==deviceId()
  const restart=changed&&run&&!done&&!run.paused&&playing&&!musicPaused
  if(changed){stopPreview();stopMusic()}
  speaker=d&&!isPhone(d)?{id:d.id,name:d.name}:null
  if(isPhone(d))prefs.phone={id:d.id,name:d.name}
  persist()
  if(run){
    run.speaker=speaker;checkpoint()
    if(restart&&deviceId())syncMusic((current().ms-remaining(run))/1000)
    playerPanel()
  }
  if(view==='spotify')spotifyDialog()
  if(view==='music')musicDialog()
}
async function verifyOutput(current){
  const list=await spotify.devices()
  if(!current())return false
  setDevices(list)
  const device=listedOutput()
  if(!device){
    if(speaker)throw new Error('The selected device is offline. Choose an available device under Play on.')
    if(devices.some(isPhone))throw new Error('Choose your phone under Play on before starting.')
    throw new Error('Spotify can’t find your phone.')
  }
  if(!device.active){
    const active=await spotify.activate(device.id)
    if(!current())return false
    setDevices(active)
  }
  if(device.id!==deviceId()||!listedOutput()?.active)throw new Error('Spotify hasn’t confirmed the selected device. Try again.')
  return true
}
const roles={roll:'Rounds',intro:'Opening round',hype:'Final round',rest:'Rest'}
function filteredLists(val){
  return opt(val,'','None')+(val&&!listName(val)?opt(val,val,'Saved playlist'):'')+lists.map(v=>opt(val,v.id,v.name)).join('')
}
function musicDialog(page='music'){
  const b=source
  const duration='<div class="stack">'+step(b,'min')+step(b,'max')+'</div>'
  const range=b.mode!=='time'?'<div class="section">Song length</div>'+duration:toggle('match','Match songs to round length',b.match)
  const options=Object.entries(roles).map(([key,label])=>field(label,'<select data-list="'+key+'">'+filteredLists(b.playlists[key])+'</select>')).join('')
  const data=library.get(b.playlists.roll)
  const eligible=data?.filter(t=>b.mode==='time'||t.sec>=b.min&&t.sec<=b.max)
  const bjj=lists.filter(x=>/^BJJ\s*[-–—]/i.test(x.name))
  const fav=bjj.length?'<div class="section">BJJ playlists</div><div class="inline fav">'+bjj.map(x=>btn('favorite',esc(x.name.replace(/^BJJ\s*[-–—]\s*/i,'')),b.playlists.roll===x.id?'primary':'default',x.id)).join('')+'</div>':''
  if(page==='range'){
    modal('range','Song length',duration+note('Only songs in this range will be used for rounds. Rest tracks can be any length.'),btn('music-done','Done','primary'))
    return
  }
  const status=libraryError?note(libraryError,'warn'):loading||pending.size?note('Loading music…'):
    data?note(eligible.length+' of '+data.length+' songs fit these rounds.',eligible.length?'':'warn'):''
  modal('music','Round music',(connected()?fav+options+status+devicePicker()+btn('refresh',icon('reset')+'Refresh','minimal'):
    note('Connect Spotify to choose music for rounds, rest, an opener and a final track.')+btn('connect',icon('spotify')+'Connect Spotify','default big'))+
    range+(hasMusic(b)?btn('clear-music','Turn music off','minimal'):''),
    btn('music-done','Done','primary'))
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
  const ids=new Set(selected().blocks.flatMap(b=>Object.values(b.playlists)).filter(Boolean))
  if(source)Object.values(source.playlists).filter(Boolean).forEach(id=>ids.add(id))
  await Promise.all([...ids].map(loadTrackList))
  if(!run)update()
  if(view==='music')musicDialog()
}
async function refresh(reset=false){
  if(!connected())return
  const epoch=++refreshEpoch
  pending.clear();libraryError='';loading=true
  if(reset)library.clear()
  if(view==='spotify')spotifyDialog()
  if(view==='music')musicDialog()
  const [listResult,deviceResult]=await Promise.allSettled([spotify.playlists(),spotify.devices()])
  if(epoch!==refreshEpoch)return
  if(listResult.status==='fulfilled')lists=listResult.value
  else libraryError=listResult.reason.message
  if(deviceResult.status==='fulfilled')setDevices(deviceResult.value)
  else libraryError=libraryError||deviceResult.reason.message
  await loadSelections()
  if(epoch!==refreshEpoch)return
  loading=false;tools()
  if(view==='spotify')spotifyDialog()
  if(view==='music')musicDialog()
  if(!run)update()
}
function stopPreview(){
  preview++
  const target=previewTarget
  previewTarget=''
  if(target&&connected())return spotify.pause(target).catch(()=>{})
}
async function testTrack(){
  const attempt=++preview
  const currentTest=()=>attempt===preview&&!run&&view==='spotify'
  toast('Checking Spotify…')
  try{
    if(!await verifyOutput(currentTest))return
  }catch(e){
    if(currentTest()){spotifyDialog();toast(e.message)}
    return
  }
  const first=plan.rows.find(r=>r.track||r.restTrack)
  let song=first?.track||first?.restTrack
  if(!song){
    const id=selected().blocks.find(b=>b.playlists.roll)?.playlists.roll||lists[0]?.id
    if(!id)return toast('Choose a playlist first.')
    await loadTrackList(id)
    if(!currentTest())return
    song=library.get(id)?.[0]
  }
  if(!song)return toast(libraryError||'No playable tracks in that playlist.')
  const target=deviceId()
  previewTarget=target
  try{await spotify.play(song,target)}
  catch(e){if(attempt===preview)previewTarget='';throw e}
  if(currentTest()){
    spotifyDialog()
    toast('Playing '+song.name+' for five seconds.'+(first?'':' Choose round music to use it in your session.'))
  }
  setTimeout(async()=>{
    if(attempt!==preview||run&&current()?.type!=='prep')return
    try{
      const s=await spotify.state()
      if(attempt===preview&&s?.deviceId===target&&s.track.uri===song.uri&&s.playing&&s.progressSec<12)await stopPreview()
    }catch{}finally{if(attempt===preview)previewTarget=''}
  },5000)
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
  const main=$('#main-action'),extra=$('#extra'),jump=$('#jump')
  main.innerHTML=done?icon('check')+'Done':run&&!run.paused?icon('pause')+'Pause':icon('play')+(run?'Resume':'Start')
  if(checking)main.textContent='Checking…'
  main.disabled=checking||!!plan.error
  extra.disabled=done
  extra.innerHTML=run?'+30s':state.tab==='builder'?icon('plus')+'Block':
    quick().mode==='time'?'+30s':plannedMusic()?icon('shuffle')+'Shuffle':icon('music')+'Music'
  jump.innerHTML=run&&!done?'Skip'+icon('skip'):icon('reset')+'Reset'
  extra.setAttribute('aria-label',extra.textContent==='+30s'?run?'Add 30 seconds':'Add 30 seconds per round':extra.textContent==='Block'?'Add block':extra.textContent)
}
function paint(now=Date.now()){
  const s=current(),r=activeRow()||plan.rows[done?plan.rows.length-1:0]
  if(!r)return
  const left=done?0:run?remaining(run,now)/1000:r.sec
  const at=done?plan.rows.length-1:s?.at||0
  const prep=s?.type==='prep',rest=s?.type==='rest',work=!prep&&!rest
  const tick=[Math.ceil(left),at,s?.type,run?.paused,done].join('|')
  if(tick===lastTick)return
  lastTick=tick
  const role=work&&r.swap&&left<=r.sec/2
  const imminent=run&&!run.paused&&work&&left<=10
  const next=plan.rows[at+1]
  const label=kinds[r.kind][1]
  const phase=done?'Done':run?.paused?'Paused':prep?'Ready':rest?'Rest':label
  const n=rest?at+2:at+1
  let cueText='';let tag=true
  if(done){tag=false;cueText='Class complete'}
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
const plannedMusic=()=>plan.rows.some(r=>r.track||r.restTrack)
function playerPanel(){
  const container=$('#now-playing')
  if(!container)return
  const s=musicState?.track||songForStep()
  const playingNow=playing&&!musicPaused&&musicState?.playing!==false&&!run?.paused
  container.innerHTML='<div class="section">Spotify</div><div class="grouper">'+icon('spotify')+
    '<span class="grow"><span class="ellipsis">'+esc(s?.name||'Music paused')+'</span><small class="ellipsis">'+esc(s?.artist||output()?.name||'Spotify Connect')+'</small></span></div>'+
    (songForStep()&&!run.paused?'<div class="transport">'+tiny('prev','prev','Previous song')+tiny('play-song',playingNow?'pause':'play',playingNow?'Pause music':'Play music')+tiny('skip-song','skip','Next song')+'</div>':'')+
    (musicIssue?note(musicIssue,'warn')+btn('retry-song','Retry music','minimal'):'')
}
function livePanel(){
  config.classList.remove('long')
  const s=current(),r=activeRow(),next=plan.rows[s?.at+1]
  const row=(key,value,id='')=>'<div class="live-row"><span>'+key+'</span><strong id="'+id+'">'+esc(value)+'</strong></div>'
  const part=s?.type==='prep'?'Get ready':s?.type==='rest'?'Rest':r?.name
  config.innerHTML='<div class="row-head"><h2>'+esc(done?'Class complete':plan.name)+'</h2>'+icon(done?'check':'timer')+'</div>'+
    '<div>'+(!done?row('Now',part)+row('Up next',s.type==='prep'?r.name:s.type==='work'&&r.rest?'Rest · '+fmt(r.rest):next?next.name+' · '+fmt(next.sec):'Finish'):
      row('Rounds',plan.rows.length))+
    row('Planned time',fmt(plan.total))+row(done?'Finished':'Ends at',clock(done?Date.now():finishAt(run)),'live-finish')+'</div>'+
    (!done&&plannedMusic()?'<div class="fields" id="now-playing"></div>':'')+
    '<div class="spacer"></div>'+
    (done?btn('again',icon('reset')+'Run again','default big'):
      btn('end',icon('flag')+'End session','danger big'))
  playerPanel()
}
async function poll(){
  if(!run||done||run.paused||!playing||!connected()||!songForStep()||document.hidden||poll.busy)return
  const version=musicVersion
  const valid=()=>run&&!done&&!run.paused&&playing&&version===musicVersion
  poll.busy=true
  try{
    const data=await spotify.state()
    if(!valid()||!data||data.deviceId!==deviceId())return
    musicState=data
    if(data.playing){musicIssue='';playing=true}
    // Music transport can never rewind a live round. The schedule owns the clock.
    playerPanel()
  }catch(e){if(valid()){musicIssue=e.message;playerPanel()}}
  finally{poll.busy=false}
}
function command(task,starting=false){
  const version=++musicVersion
  task.catch(e=>{
    if(run&&version===musicVersion&&!done){
      if(starting){playing=false;musicState=null}
      musicIssue=e.message
      playerPanel();toast(musicIssue)
    }
  })
}
function stopMusic(){
  musicVersion++
  const wasPlaying=playing
  playing=false;musicState=null
  if(wasPlaying&&connected()){
    spotify.cancelPending()
    return spotify.pause(deviceId()).catch(()=>{})
  }
}
function syncMusic(offset=0){
  musicState=null;musicPaused=false;musicIssue=''
  const t=songForStep()
  if(!t||!connected()){stopMusic();return}
  const r=activeRow(),rest=current().type==='rest'
  const queue=plan.rows.slice(r.round).map(v=>rest?v.restTrack:v.track).filter(Boolean)
  if(!queue.length&&current().ms>t.sec*1000)queue.push(t)
  playing=true
  command(spotify.play(t,deviceId(),offset%t.sec,queue),true)
}
function enter(){
  if(!run)return
  if(!current()){
    done=true;run.paused=false;stopMusic();wake(false);ring('done')
    $('#announcer').textContent='Class complete'
    if(view==='end')close()
  }else{
    const s=current(),r=activeRow()
    if(!run.paused){
      const drift=Math.max(0,s.ms-remaining(run))
      if(s.type!=='prep'&&previewTarget){
        if(songForStep()){preview++;previewTarget=''}
        else stopPreview()
      }
      syncMusic(drift<1000?0:drift/1000)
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
  if(resumeSession){
    advance(resumeSession,now)
    if(resumeSession.i>=resumeSession.steps.length){resetRun();toast('This session has finished.');return}
    run=resumeSession;resumeSession=null
  }else{
    if(state.tab==='quick'&&quick().by==='end'&&quick().mode==='fit')plan=compose(selected(),prefs,library,state.seed,now)
    if(plan.error){toast(plan.error);update();return}
    run=begin(copy(plan),now)
  }
  audio.then(ok=>{if(!ok&&!prefs.muted)toast('Timer cues are unavailable. Tap the sound control to try again.')})
  wake(true)
  plan=run.plan
  run.speaker=speaker
  document.body.classList.add('running');timelineView();setup();enter()
  if(matchMedia('(max-height: 540px) and (orientation: landscape)').matches&&!stage.classList.contains('focus'))focusTimerOn()
  if(!stage.classList.contains('focus'))window.scrollTo({top:0,behavior:'instant'})
}
function primary(){
  if(done){resetRun();return}
  if(!run){start();return}
  tick();if(done)return
  const before=run.i
  pause(run)
  if(before!==run.i){enter();return}
  if(run.paused){
    silence()
    if(playing&&!musicPaused&&connected())command(spotify.pause(deviceId()))
  }else{
    unlockSound();wake(true)
    if(playing&&!musicPaused&&connected())command(spotify.resume(deviceId()),true)
    else if(!playing&&songForStep())syncMusic((current().ms-remaining(run))/1000)
  }
  checkpoint();controls();paint();livePanel();$('#stats').innerHTML=summary()
}
function resetRun(){
  if(stage.classList.contains('focus'))exitFocus()
  close();silence();wake(false);stopPreview();stopMusic();run=null;resumeSession=null;done=false;checkpoint()
  speaker=null
  document.body.classList.remove('running')
  state.seed=rand();update();checkUpdates()
}
function showFocusControls(){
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
  if(saved.i>=saved.steps.length){checkpoint();return}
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
  else if(key==='match')source.match=value
  else prefs[key]=value
  if(draft||view==='music')return
  update()
}
function setPreset(id){
  let chosen=copy(id.startsWith('s')?state.saved[+id.slice(1)]:catalog()[+id.slice(1)])
  if(!chosen)return
  if(state.tab==='quick'&&!id.startsWith('s')){
    const prev=quick()
    chosen.blocks[0].playlists=copy(prev.playlists)
    chosen.blocks[0].min=prev.min;chosen.blocks[0].max=prev.max
  }
  state[state.tab]=chosen;state.seed=rand();close();update()
  if(quick().mode==='song'&&state.tab==='quick'&&!quick().playlists.roll)editMusic()
  loadSelections()
}
function savePreset(){
  const name=$('#preset-name').value.trim()
  if(!name)return toast('Enter a name for this preset.')
  const arr=state.saved,i=arr.findIndex(s=>s.tab===state.tab&&s.name.toLowerCase()===name.toLowerCase())
  selected().name=name
  const entry={...copy(selected()),tab:state.tab}
  if(i>=0)arr[i]=entry
  else arr.push(entry)
  if(!persist())return toast('Storage is unavailable. Free up space to save this preset.')
  close();update();toast(name+' saved on this device.')
}
const actions={
  mode:v=>{if(!run){state.tab=v;update();loadSelections()}},
  presets:savedDialog,preset:setPreset,
  save:()=>{modal('save',state.tab==='quick'?'Save preset':'Save class',field('Name',textInput('preset-name',selected().name))+note('Saving with the same name updates your saved version on this device.'),btn('save-now','Save','primary'));$('#preset-name').select()},
  'save-now':savePreset,
  'delete-preset':v=>modal('deleting','Delete preset?',note('Remove '+state.saved[+v.slice(1)].name+' from this device?'),btn('confirm-delete','Delete','danger',v)+btn('presets','Cancel','default')),
  'confirm-delete':v=>{state.saved.splice(+v.slice(1),1);persist();savedDialog()},
  new:()=>{close();state.builder={name:'My class',blocks:[preset('warmup')]};update();draft=copy(state.builder.blocks[0]);edit=0;blockDialog()},
  close:dismiss,
  tab:(v,b)=>{
    const item=draft||quick()
    item[b.dataset.key]=v
    if(draft)blockDialog()
    else update()
  },
  add:()=>{edit=-1;draft=preset('roll');blockDialog()},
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
  spotify:()=>{if(!connected()&&!run&&location.hostname==='baddarts.club'&&view!=='settings')return actions.connect();spotifyDialog()},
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
  favorite:v=>{source.playlists.roll=v;libraryError='';loadSelections();musicDialog()},
  'clear-music':()=>{source.playlists=blank().playlists;actions['music-done']()},
  'music-done':()=>{
    if(draft){draft=source;source=null;blockDialog()}
    else{state.quick.blocks[0]=source;close();update();loadSelections()}
  },
  retry:()=>loadSelections(),
  'retry-song':()=>{if(!run.paused){syncMusic((current().ms-remaining(run))/1000);playerPanel()}else toast('Resume the timer first.')},
  prev:async()=>{await spotify.previous(deviceId());setTimeout(poll,450)},
  'skip-song':async()=>{await spotify.next(deviceId());setTimeout(poll,450)},
  'play-song':async()=>{
    if(playing&&!musicPaused&&musicState?.playing!==false){
      await spotify.pause(deviceId());musicPaused=true
    }else{
      if(!playing&&songForStep())syncMusic((current().ms-remaining(run))/1000)
      else await spotify.resume(deviceId())
      musicPaused=false;playing=true
    }
    playerPanel();setTimeout(poll,450)
  },
  plan:()=>{prefs.openPlan=!prefs.openPlan;persist();planView()},
  shuffle,play:primary,
  extra:()=>{
    if(run){
      if(!addTime(run,30000)){toast('The selected finish time is locked.');return}
      checkpoint();timelineView();paint();livePanel()
    }else if(state.tab==='builder')actions.add()
    else if(quick().mode==='time'){quick().work=Math.min(7200,quick().work+30);update()}
    else if(plannedMusic())shuffle()
    else editMusic()
  },
  jump:()=>{
    if(done){resetRun();return}
    if(run){skip(run);enter();return}
    const saved=[...state.saved.filter(s=>s.tab===state.tab),...catalog()].find(s=>s.name===selected().name)
    if(saved){
      const keep=selected().blocks[0].playlists
      state[state.tab]=copy(saved)
      if(state.tab==='quick'&&!saved.tab)quick().playlists=keep
      update();loadSelections();toast('Reset to '+saved.name+'.')
    }else savedDialog()
  },
  expand:()=>stage.classList.contains('focus')?exitFocus():focusTimerOn(),
  end:()=>modal('end','End this session?',note('The timer and any music started for this session will stop.'),btn('stop','End session','danger')+btn('close','Keep going','default')),
  stop:resetRun,again:()=>{resetRun();start()},
  restore:()=>{close();return start()}
}
document.addEventListener('click',async ev=>{
  const b=ev.target.closest('button[data-act]')
  if(!b||b.disabled)return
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
    const list=draft.playlists;draft=preset(t.value,{playlists:list});blockDialog()
  }
  if(t.id==='device')selectDevice(t.value)
  if(t.dataset.list){
    source.playlists[t.dataset.list]=t.value;libraryError=''
    loadSelections();musicDialog()
  }
})
document.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&view==='number'){e.preventDefault();actions['number-done']();return}
  if(e.key==='Enter'&&view==='save'){e.preventDefault();savePreset();return}
  if(sheet.open||e.target.matches('input,select,textarea')||e.repeat||e.metaKey||e.ctrlKey||e.altKey)return
  if(e.key==='Escape'&&stage.classList.contains('focus'))exitFocus()
  if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();primary()}
})
async function checkUpdates(){
  if(run||sheet.open||typeof BUILD==='undefined'||BUILD.startsWith('__'))return
  try{
    const res=await fetch('./?u='+Date.now(),{cache:'no-store'})
    const next=(await res.text()).match(/const BUILD = '([a-f0-9]+)'/)?.[1]
    if(next&&next!==BUILD&&!run&&!sheet.open&&sessionStorage.getItem('mt.up')!==next){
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
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){tick();if(!run)checkUpdates()}})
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
