import {planBlock} from './planner.js'
export const kinds = {
  roll:['Rolling','Roll'], positional:['Positional sparring','Position'], drill:['Drilling','Drill'],
  shark:['Shark tank','Shark tank'], warmup:['Warm-up','Warm up'], technique:['Technique','Technique'],
  recovery:['Recovery','Recover']
}
export const blank = (patch={})=>({
  kind:'roll',name:'Rolling',mode:'time',count:6,work:300,rest:60,target:1560,by:'length',end:'20:30',
  min:150,max:540,match:true,finish:'exact',swap:false,partners:true,playlists:{roll:'',rest:'',intro:'',hype:''},...patch
})
export function preset(kind,patch) {
  const initial={
    roll:{},positional:{count:10,work:120,rest:15},drill:{count:4,work:180,rest:30,swap:true,partners:false},
    shark:{count:10,work:60,rest:0},warmup:{count:1,work:600,rest:0},
    technique:{count:1,work:900,rest:0},recovery:{count:1,work:120,rest:0}
  }
  return blank({kind,name:kinds[kind][0],...initial[kind],...patch})
}
export function starterClasses(){
  return [
    {name:'Full class',blocks:[preset('warmup'),preset('technique'),preset('positional',{count:4,work:135,rest:20}),preset('roll',{count:5,work:276,rest:30})]},
    {name:'Competition class',blocks:[preset('warmup'),preset('drill',{count:2,work:270,rest:60}),preset('roll',{count:5,work:360,rest:60}),preset('recovery',{work:360})]},
    {name:'Positional class',blocks:[preset('technique',{work:600}),preset('positional',{count:5,work:156,rest:30}),preset('shark'),preset('recovery',{work:300})]}
  ]
}
export function starterTimers(){
  return [
    ['Open mat',preset('roll')],['Competition',preset('roll',{count:5,work:360})],
    ['Positional sparring',preset('positional')],['Shark tank',preset('shark')],
    ['Drilling',preset('drill')],['Music rounds',preset('roll',{mode:'song'})],
    ['Fit to time',preset('roll',{mode:'fit'})]
  ].map(([name,b])=>({name,blocks:[b]}))
}
export function fmt(t) {
  const sec=Math.max(0,Math.ceil(t-0.00001))
  return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')
}
export const clock=ms=>new Date(ms).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})
export const total=rows=>Math.round(rows.reduce((s,r)=>s+r.sec+r.rest,0)*1000)/1000
export const hasMusic=b=>Object.values(b.playlists).some(Boolean)
export function compose(set,prefs,library,seed,now=Date.now()){
  const rows=[],warnings=new Set()
  let deadline=0,error=''
  set.blocks.forEach((b,i)=>{
    const pools={}
    for(const [role,id] of Object.entries(b.playlists))if(id)pools[role]=library.get(id)||[]
    let target=b.target
    if(b.mode==='fit'&&b.by==='end'){
      const end=new Date(now)
      end.setHours(...b.end.split(':').map(Number),0,0)
      target=(end.getTime()-now)/1000-prefs.prep
      if(!(target>=10)){error='Choose a later finish time for today.';target=60}
      else if(b.finish==='exact')deadline=end.getTime()
    }
    const part=planBlock({...b,target},pools,seed+7919*i)
    if(hasMusic(b)&&!Object.values(pools).some(x=>x.length))warnings.add('Music unavailable. Timed rounds and cues will still run.')
    if(b.mode==='song'&&!b.playlists.roll)warnings.add('Choose a rolling playlist to time rounds by song. Until then each round is '+fmt(b.work)+'.')
    for(const w of part.warnings)warnings.add(w)
    part.rounds.forEach((r,num)=>rows.push({...r,block:i,number:num+1,kind:b.kind,name:b.name,
        instruction:b.instruction||'',swap:b.swap,partners:b.partners,round:rows.length+1,mode:b.mode}))
  })
  return {name:set.name,rows,deadline,prep:prefs.prep,total:total(rows),error,warnings:[...warnings]}
}
export function timeline(plan) {
  const steps=[]
  if(plan.prep)steps.push({type:'prep',at:0,ms:Math.round(plan.prep*1000)})
  plan.rows.forEach((r,at)=>{
    steps.push({type:'work',at,ms:Math.round(r.sec*1000)})
    if(r.rest)steps.push({type:'rest',at,ms:Math.round(r.rest*1000)})
  })
  return steps
}
export function begin(plan,now=Date.now(),waitForStart=false){
  const steps=timeline(plan)
  const run={plan,steps,i:0,end:Math.min(now+steps[0].ms,plan.deadline||Infinity),
    paused:false,left:0,flags:[],origin:now,spent:{work:0,rest:0,completed:0,since:now,progress:0}}
  if(waitForStart){run.waitForStart=true;holdFirstRound(run)}
  return run
}
// The first work interval needs a separate confirmation after the countdown.
// Persist the hold so neither a delayed tick nor a reload can run past it.
export const waiting=run=>!!run?.waitForStart&&run.steps[run.i]?.type==='work'
function holdFirstRound(run){
  if(waiting(run)){run.paused=true;run.left=run.steps[run.i].ms}
}
export function releaseStart(run,now=Date.now()){
  if(!waiting(run)||!run.paused)return false
  delete run.waitForStart
  return pause(run,now)
}
const deadline=run=>run.plan.deadline||Infinity
export const remaining=(run,now=Date.now())=>Math.max(0,Math.min(
  run.paused?run.left:run.end-now,deadline(run)-now))
export function finishAt(run,now=Date.now()){
  const end=run.paused?now+run.left:run.end
  return Math.min(deadline(run),end+run.steps.slice(run.i+1).reduce((n,s)=>n+s.ms,0))
}
// Older checkpoints contain no elapsed counters. Their previous steps are
// the best available estimate. A paused checkpoint has no running clock.
function recoverSpent(run){
  const step=run.steps[run.i]
  const spent={work:0,rest:0,completed:0,since:run.end-(step?.ms||0),progress:0}
  for(const s of run.steps.slice(0,run.i)){
    if(s.type!=='prep')spent[s.type]+=s.ms
    if(s.type==='work')spent.completed++
  }
  if(step&&run.paused){
    spent.progress=Math.max(0,step.ms-run.left)
    if(step.type!=='prep')spent[step.type]+=spent.progress
  }
  return spent
}
function nextStep(run,at){
  run.i=at>=deadline(run)?run.steps.length:run.i+1
  run.flags=[];run.paused=false;run.left=0
  run.spent.progress=0;run.spent.since=at
  run.end=Math.min(deadline(run),at+(run.steps[run.i]?.ms||0))
  holdFirstRound(run)
}
// A delayed browser tick can cross several bells. Advance against the prior
// absolute deadline and play cues only for the newly visible step.
export function advance(run,now=Date.now()){
  const spent=run.spent??=recoverSpent(run)
  if(run.undo&&now>=run.undo.until)delete run.undo
  while(run.i<run.steps.length&&!run.paused){
    const s=run.steps[run.i],until=Math.min(now,run.end,deadline(run))
    const elapsed=Math.max(0,until-spent.since)
    if(s.type!=='prep')spent[s.type]+=elapsed
    spent.progress+=elapsed;spent.since+=elapsed
    if(until<run.end&&until<deadline(run))break
    if(s.type==='work'&&spent.progress>=s.ms)spent.completed++
    delete run.undo
    nextStep(run,until)
  }
  if(run.paused&&now>=deadline(run))nextStep(run,deadline(run))
}
// A read must not advance the live cursor or suppress the next bell.
export function totals(run,now=Date.now()){
  const snapshot={...run,spent:run.spent&&{...run.spent}}
  advance(snapshot,now)
  const {work,rest,completed}=snapshot.spent
  return {work:work/1000,rest:rest/1000,completed}
}
function currentStep(run,now){
  const before=run.i
  advance(run,now)
  // A command at a bell should never accidentally edit the following step.
  return before===run.i&&!waiting(run)&&run.steps[run.i]
}
export function pause(run,now=Date.now()){
  if(!currentStep(run,now))return false
  if(run.paused){
    run.end=Math.min(deadline(run),now+run.left)
    run.spent.since=now;run.paused=false;run.left=0
  }else{run.left=remaining(run,now);run.paused=true}
  return true
}
export function skip(run,now=Date.now()){
  if(!currentStep(run,now))return false
  run.undo={i:run.i,until:now+8000,left:remaining(run,now),flags:run.flags,
    paused:run.paused,progress:run.spent.progress,waitForStart:run.waitForStart}
  nextStep(run,now)
  return true
}
export function canUndo(run,now=Date.now()){
  return !!run?.undo&&run.undo.i+1===run.i&&now<run.undo.until&&now<deadline(run)&&
    (!run.steps[run.i]||run.paused||now<run.end)
}
export function undoSkip(run,now=Date.now()){
  if(!canUndo(run,now))return false
  advance(run,now)
  const saved=run.undo
  delete run.undo
  run.i=saved.i;run.paused=saved.paused;run.flags=saved.flags
  if(run.steps[run.i].type==='prep'&&saved.waitForStart)run.waitForStart=true
  run.end=Math.min(deadline(run),now+saved.left)
  run.left=run.paused?run.end-now:0
  run.spent.since=now;run.spent.progress=saved.progress
  return true
}
export function restartStep(run,now=Date.now()){
  const s=currentStep(run,now)
  if(!s)return false
  delete run.undo
  run.end=Math.min(deadline(run),now+s.ms)
  run.left=run.paused?run.end-now:0
  run.spent.since=now;run.spent.progress=0;run.flags=[]
  return true
}
export function adjustTime(run,ms,now=Date.now()){
  if(!Number.isFinite(ms))return false
  const s=currentStep(run,now)
  if(!s)return false
  const left=remaining(run,now)
  const delta=Math.min(deadline(run)-now-left,Math.max(Math.min(0,1000-left),Math.round(ms)))
  if(!delta)return false
  delete run.undo
  s.ms+=delta
  if(run.paused)run.left=left+delta
  else run.end=now+left+delta
  if(s.type==='prep')run.plan.prep=s.ms/1000
  else run.plan.rows[s.at][s.type==='rest'?'rest':'sec']=s.ms/1000
  if(delta>0)run.flags=run.flags.filter(k=>k==='half')
  run.plan.total=total(run.plan.rows)
  return true
}
export function addTime(run,ms,now=Date.now()){
  return ms>0&&adjustTime(run,ms,now)
}
