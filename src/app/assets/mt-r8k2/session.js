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
export function begin(plan,now=Date.now()){
  const steps=timeline(plan)
  return {plan,steps,i:0,end:now+steps[0].ms,paused:false,left:0,flags:[],origin:now}
}
export const remaining=(run,now=Date.now())=>Math.max(0,run.paused?run.left:run.end-now)
export function finishAt(run,now=Date.now()){
  const end=now+remaining(run,now)+run.steps.slice(run.i+1).reduce((n,s)=>n+s.ms,0)
  return Math.min(run.plan.deadline||Infinity,end)
}
// A delayed browser tick can cross several bells. Advance against the prior
// absolute deadline and play cues only for the newly visible step.
export function advance(run,now=Date.now()){
  if(run.plan.deadline&&now>=run.plan.deadline){
    run.i=run.steps.length;run.paused=false;run.end=now;return
  }
  if(run.paused)return
  while(run.i<run.steps.length&&now>=run.end){
    run.i++;run.flags=[]
    run.end+=run.steps[run.i]?.ms||0
  }
  if(run.plan.deadline)run.end=Math.min(run.end,run.plan.deadline)
}
export function pause(run,now=Date.now()){
  if(run.paused){run.paused=false;run.end=now+run.left;advance(run,now)}
  else{run.left=remaining(run,now);run.paused=true}
}
export function skip(run,now=Date.now()){
  run.paused=false;run.end=now;advance(run,now)
}
export function addTime(run,ms,now=Date.now()){
  const s=run.steps[run.i]
  const allowed=(run.plan.deadline||Infinity)-now-remaining(run,now)
  const delta=Math.min(ms,allowed)
  if(!s||delta<=0)return false
  s.ms+=delta
  if(run.paused)run.left+=delta
  else run.end+=delta
  if(s.type==='prep')run.plan.prep+=delta/1000
  else run.plan.rows[s.at][s.type==='rest'?'rest':'sec']+=delta/1000
  run.flags=run.flags.filter(k=>k==='half')
  run.plan.total=total(run.plan.rows)
  return true
}
