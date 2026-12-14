if(window.parent===window){location.replace("../../#blitz")}
const $=id=>document.getElementById(id), area=$('area'),board=$('board'),fx=$('fx'),g=fx.getContext('2d'),panel=$('panel')
const nums=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5],pi=Math.PI,step=pi/10,half=260
function scoreAt(x,y){
 const r=Math.hypot(x,y),n=nums[Math.floor((Math.atan2(x,-y)+step/2+2*pi)/step)%20]
 if(r>170)return [0,'MISS']
 if(r<=6.35)return [50,'BULL']
 if(r<=15.9)return [25,'25']
 if(r>=162)return [2*n,'D'+n]
 if(r>=99&&r<=107)return [3*n,'T'+n]
 return [n,String(n)]
}
function face(c){
 c.scale(800/half,800/half);c.translate(half,half)
 function arc(r,color,start=0,end=2*pi,hole=0,wire='#090910',w=.8){
 c.beginPath();c.arc(0,0,r,start,end);if(hole)c.arc(0,0,hole,end,start,true);c.closePath();c.fillStyle=color;c.fill();c.strokeStyle=wire;c.lineWidth=w;c.stroke()
 }
 arc(249,'#080812');arc(246,'#332d40')
 for(let i=0;i<40;i++)arc(243,['#24212e','#282434','#322d3d','#292533'][i%4],i*step/2,(i+1)*step/2,215,'transparent')
 arc(232,'#161421',0,2*pi,230);arc(219,'#08070b');arc(215,'#211e26');arc(211,'#100f16')
 nums.forEach((n,i)=>{
 const a=i*step-pi/2,s=a-step/2,e=s+step,b=i%2?'#f6dfb9':'#18151e',m=i%2?'#00ad80':'#ef2343'
 for(const [r,h,col] of [[170,162,m],[162,107,b],[107,99,m],[99,15.9,b]])arc(r,col,s,e,h,'#080811',.85)
 c.fillStyle='#fff4df';c.font='bold 30px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText(n,190*Math.cos(a),190*Math.sin(a)+1)
 })
 arc(15.9,'#00ad80');arc(6.35,'#ef2343')
 for(let r of [6.35,15.9,99,107,162,170,213]){c.beginPath();c.arc(0,0,r,0,2*pi);c.strokeStyle='#fff1bdab';c.lineWidth=.4;c.stroke()}
 for(let i=0;i<4;i++){c.rotate(pi/4+i*pi/2);c.translate(231,0);arc(5,'#0b0910');arc(3,'#847f89');c.fillStyle='#080812';c.fillRect(-2,-.6,4,1.2);c.translate(-231,0);c.rotate(-pi/4-i*pi/2)}
 for(let y=-170;y<170;y+=1.9)for(let x=-170;x<170;x+=1.9)if(x*x+y*y<28900){c.fillStyle=Math.random()<.52?'#09001130':'#ffffff16';c.fillRect(x,y,Math.random()*1.2,.88)}
}
face(board.getContext('2d'))
const options=[['drag','Aim drag',0,180,85,' ms'],['sway','Aim wobble',0,200,115,'%'],['pace','Time to first perfect release',300,1200,500,' ms'],['window','Perfect window',40,300,100,' ms'],['error','Timing penalty',0,200,100,'%'],['zoom','Aim zoom',0,14,8,'%'],['size','Ring size',50,160,100,'%']]
let cfg={}
try{
 cfg=JSON.parse(localStorage.blitzTuning3||localStorage.blitzTuning2||'{}')
 if(!localStorage.blitzTuning3){
  if(cfg.pace===650)delete cfg.pace
  if(cfg.window===130)delete cfg.window
 }
}catch{}
function controls(clear=false){
 $('settings').replaceChildren()
 for(let [key,label,min,max,def,u] of options){
 let el=document.createElement('label')
 el.innerHTML=label+'<output></output><input type=range min='+min+' max='+max+' step=5>'
 let input=el.lastChild;input.step=key==='zoom'?1:5;input.value=clear?def:cfg[key]??def
 input.oninput=()=>{cfg[key]=+input.value;el.firstElementChild.textContent=input.value+u;try{localStorage.blitzTuning3=JSON.stringify(cfg)}catch{}}
 input.oninput();$('settings').append(el)
 }
}
let practice=false
function baseSettings(){for(const row of options)cfg[row[0]]=row[4]}
baseSettings()
let ctx,muted=false
function tone(hz,end,len,v){
 if(muted||!ctx)return
 let o=ctx.createOscillator(),a=ctx.createGain(),t=ctx.currentTime
 o.connect(a);a.connect(ctx.destination);o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(end,t+len);a.gain.value=v;a.gain.exponentialRampToValueAtTime(.0001,t+len);o.start();o.stop(t+len)
}
$('sound').onclick=()=>{muted=!muted;$('waves').style.display=muted?'none':'';$('sound').setAttribute('aria-pressed',!muted)}
let total,visit,thrown,maximum,hits,darts,flight,clearAt,holding=null,targetX=0,targetY=0,x=0,y=0,scale=1,locationRect
const upgrades=[
 ['Steady Hand','#4ff790','Less aim wobble','sway',-.15,'%'],
 ['Fine Point','#53baff','Smaller ring & less vertical error','size',-.12,'%'],
 ['Slow Motion','#d78aff','Longer pulse cycle','pace',.15,' ms'],
 ['Sweet Spot','#ffd765','Wider perfect release window','window',.20,' ms'],
 ['Quick Draw','#47ecff','Less drag on your aim','drag',-.20,' ms'],
 ['Laser Focus','#ff75bd','Less sideways drift','lateral',-.16,'%'],
 ['Fire Dart','#ff773a','Double the hit score'],
 ['Explosive','#ff5494','Adds both neighbours or +50 on bulls'],
 ['Frostbite','#72e3ff','Freeze 2s on hit · 60s cap'],
 ['Lightning','#c281ff','Chain to outer bull for +25'],
 ['Midas Touch','#ffcf41','Triple the hit score'],
 ['Double Vision','#49ffde','Score a mirrored hit too']
]
let levels,packets,rerolls,choices,waiting,review
const modal=$('cards'),max=3
function startRun(){
 newLeagueRun()
 freshClock()
 levels=upgrades.map(()=>0);packets=0;rerolls=2;waiting=false;review=false;choices=[]
 if(modal.open)modal.close()
}
function factor(i,extra=0){return 1+upgrades[i][4]*(levels[i]+extra)}
function value(i,extra=0){
 if(i>=6)return levels[i]+extra?'Every '+period(i,levels[i]+extra)+' darts':'Off'
 const key=upgrades[i][3]
 return Math.round((key==='lateral'?100:cfg[key])*factor(i,extra))+upgrades[i][5]
}
const attrs=i=>'--col:'+upgrades[i][1]+';--pos:'+['1%','50%','99%'][i%3]+' '+(i%6<3?'1%':'95%')+(i>=6?';--sheet:url(special.webp)':'')
function eligible(){return levels.flatMap((l,i)=>l<max&&(!practice||i!==8)?[i]:[])}
function renderProgress(){
 cue()
 const full=!eligible().length,n=total%180
 $('fill').style.width=(full?100:n/1.8)+'%'
 $('points').textContent=full?'MAX':n+' / 180'
 $('packTitle').textContent=full?'All maxed':'Next pack'
 $('perks').innerHTML=levels.map((l,i)=>l?'<button class="art" title="'+upgrades[i][0]+' • Level '+l+'" style="'+attrs(i)+'"><span>×'+l+'</span></button>':'').join('')
}
function deal(){
 const pool=starter?[6,7,8]:eligible()
 for(let j=pool.length-1;!starter&&j>0;j--){
 const k=Math.floor(Math.random()*(j+1));[pool[j],pool[k]]=[pool[k],pool[j]]
 }
 if(choices.length&&pool.length>3&&pool.slice(0,3).every(i=>choices.includes(i))) [pool[2],pool[3]]=[pool[3],pool[2]]
 choices=pool.slice(0,3)
 $('choices').style.setProperty('--cols',choices.length)
 $('choices').innerHTML=choices.map((i,k)=>{
 const [name,col,desc]=upgrades[i]
 return '<button class="card" style="'+attrs(i)+';animation-delay:'+k*.065+'s"><section><span class=number>'+(k+1)+'</span><span class=lv>LV '+(levels[i]+1)+'/3</span><span class=art></span><h3>'+name+'</h3><span class=desc>'+desc+'</span><span class=stat>'+value(i)+' → '+value(i,1)+'</span></section></button>'
 }).join('')
 Array.from($('choices').children).forEach((b,k)=>b.onclick=()=>take(k))
 $('roll').textContent='R  ·  Reroll  ('+rerolls+' left)'
 $('roll').disabled=!rerolls||pool.length<=3
 tone(330,770,.17,.04)
}
function showCards(inspect){
 tick()
 if(ended)return
 unlockMouse()
 review=inspect
 $('clubMenu').hidden=!starter
 modal.classList.toggle('starter',starter)
 $('practice').style.display=starter?'':'none'
 $('choices').style.display=inspect?'none':''
 $('active').style.display=inspect?'':'none'
 $('roll').hidden=inspect;$('roll').style.display=inspect?'none':''
 $('back').style.display=inspect?'':'none'
 $('intro').textContent=inspect?clockText()+'  /  '+packets+' PACKS OPENED':'PAUSED  ·  '+clockText()+'  /  PACK '+String(packets+1).padStart(2,'0')+'   /   '+total+' PTS'
 $('title').textContent=inspect?'YOUR UPGRADES':'CHOOSE ONE'
 $('notes').textContent=inspect?'Earn a packet every 180 points. Restart clears your upgrades.':'Press 1–'+Math.min(3,eligible().length)+' or click a card. Upgrades last until restart.'
 if(starter){
 $('intro').textContent='BAD DARTS BLITZ   /   03:00'
 $('title').textContent='PICK YOUR FIRST DART'
 $('notes').textContent='Choose a power for your first throw. The clock starts when you aim. Every 180 points earns a pack.'
 $('roll').style.display='none'
 }
 if(inspect){
 $('active').innerHTML=upgrades.map(([name,col,desc],i)=>'<div style="'+attrs(i)+'"><span class=art></span>'+name+' · '+levels[i]+'/3<em>'+desc+' · '+value(i)+'</em></div>').join('')
 }else{choices=[];deal()}
 modal.showModal()
}
function take(k){
 if(!modal.open||review||choices[k]===undefined)return
 const i=choices[k];events.push(i);levels[i]++
 if(i>=6)nextPower[i]=thrown+1
 if(!starter)packets++
 starter=false;waiting=false;modal.close();stamp=performance.now();renderProgress()
 if(!running){$('tip').innerHTML=hint;return}
 reward()
 $('tip').innerHTML='<em>'+upgrades[i][0]+' · Level '+levels[i]+'</em> &nbsp; '+upgrades[i][2]
 tone(460,1120,.2,.055)
}
function reward(){
 if(total<(packets+1)*180||!eligible().length)return
 waiting=true
}
function inspectRun(){if(!ended&&!breakBox.open&&!modal.open&&!panel.open&&!flight&&!waiting&&!holding)showCards(true)}
$('meter').onclick=$('perks').onclick=inspectRun
$('roll').onclick=()=>{if(!starter&&!review&&rerolls&&eligible().length>3){rerolls--;deal()}}
$('back').onclick=()=>modal.close()
modal.oncancel=e=>{if(!review)e.preventDefault()}
document.onkeydown=e=>{
 if(rankingBox.open||!modal.open||review||e.repeat)return
 if(e.key.toLowerCase()==='r')$('roll').click()
 if(/^[123]$/.test(e.key))take(Number(e.key)-1)
}

let remaining=180000,running=false,ended=false,starter=true,stamp=0,ice=0,iceUsed=0,bonus=0,perfects=0,record=0,freezeTotal=0
const periods=[5,7,8,6,10,7],nextPower=[],summary=$('summary'),breakBox=$('breakBox')

$('practice').onclick=()=>{
 practice=true;starter=false;modal.close()
 try{cfg=JSON.parse(localStorage.blitzTuning3||'{}')}catch{}
 controls();$('tune').style.display='flex';$('mode').textContent='PRACTICE'
 $('pause').style.display='none'
 $('tip').innerHTML=hint;renderProgress()
}
$('tune').onclick=()=>{if(practice&&!flight&&!waiting){cancel();unlockMouse();panel.showModal()}}
$('done').onclick=$('closeBtn').onclick=()=>panel.close()
$('defaults').onclick=()=>controls(true)
function freshClock(){
 practice=false;baseSettings();$('tune').style.display='none';$('pause').style.display='flex'
 remaining=180000;running=ended=false;starter=true;ice=iceUsed=bonus=perfects=freezeTotal=0
 nextPower.fill(0);stamp=performance.now()
 $('details').textContent='';$('mode').textContent='03:00';$('mode').className=''
 $('pb').textContent=record.toLocaleString('en-GB')
 $('rack').dataset.used=''
}
function clockText(){
 if(practice)return "PRACTICE"
 const n=Math.ceil(remaining/1000)
 return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')
}
function tick(now=performance.now()){
 const elapsed=Math.max(0,now-stamp)
 stamp=Math.max(stamp,now)
 if(practice||!running||ended||waiting||modal.open||breakBox.open||panel.open)return
 const frozen=Math.min(ice,elapsed)
 ice-=frozen;freezeTotal+=frozen
 remaining=Math.max(0,remaining-(elapsed-frozen))
 const label=(ice>0?'❄ ':'')+clockText()
 if($('mode').textContent!==label)$('mode').textContent=label
 $('mode').className=ice>0?'iced':remaining<=10000?'urgent':''
 if(!remaining&&!flight)finish()
}
function finish(){
 if(ended)return
 ended=true;running=false;unlockMouse();centre()
 const high=total>record
 record=Math.max(total,record)
 try{localStorage[recordKey]=record}catch{}
 $('outcome').textContent=high?'NEW PERSONAL BEST':"TIME’S UP"
 $('final').textContent=total.toLocaleString('en-GB')
 $('stats').innerHTML=[['Darts',thrown],['Best visit',maximum],['Bonus pts',bonus],['Perfects',perfects],['Packs',packets],['Best here',record]].map(([name,n])=>'<div><small>'+name+'</small><br>'+n+'</div>').join('')
 $('build').innerHTML=$('perks').innerHTML.replaceAll('button','div')
 summary.showModal();finishLeagueRun();tone(720,180,.55,.15)
}
function pauseRun(){
 if(ended||waiting||modal.open||breakBox.open||panel.open)return
 tick();if(ended)return
 cancel();unlockMouse();breakBox.showModal()
}
function resumeRun(){stamp=performance.now();breakBox.close()}
function restart(){
 summary.close();breakBox.close();unlockMouse();reset();showCards(false)
}
summary.oncancel=e=>e.preventDefault()
breakBox.oncancel=e=>{e.preventDefault();resumeRun()}
$('pause').onclick=pauseRun;$('resume').onclick=resumeRun
$('again').onclick=$('newRun').onclick=restart
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)pauseRun()})
function period(i,l=levels[i]){return periods[i-6]+1-l}
function activeAt(n){
 const a=[]
 for(let i=6;i<upgrades.length;i++)if(levels[i]&&n>=nextPower[i]&&(n-nextPower[i])%period(i)===0)a.push(i)
 return a
}
function cue(){
 const a=activeAt(thrown+1)
 $('ready').innerHTML=a.length?'<small>Next dart</small><br>'+a.map(i=>'<span style="color:'+upgrades[i][1]+'">'+upgrades[i][0]+'</span>').join(' + '):''
 Array.from($('rack').children).forEach((el,k)=>{
 const ids=activeAt(thrown+1+k-darts.length)
 el.style.filter=ids.length?'drop-shadow(0 0 8px '+upgrades[ids[0]][1]+')':''
 el.style.setProperty('--paint',ids.length?upgrades[ids[0]][1]:'#ff1838')
 })
}
function impact(d){
 const [base,label]=scoreAt(d.x,d.y),a=d.powers,extra=[],r=Math.hypot(d.x,d.y)
 let v=base
 if(!base)return {v,base,label,extra}
 function add(x,y,points,color){v+=points;extra.push({x,y,points,color})}
 if(a.includes(7)){
 if(r<=15.9)add(0,0,50,'#ff5c98')
 else for(let side of [-1,1]){
 const theta=Math.atan2(d.x,-d.y)+side*step,bx=r*Math.sin(theta),by=-r*Math.cos(theta)
 add(bx,by,scoreAt(bx,by)[0],'#ff5c98')
 }
 }
 if(a.includes(9))add(0,0,25,'#cd81ff')
 if(a.includes(11))add(-d.x,d.y,scoreAt(-d.x,d.y)[0],'#49ffde')
 if(a.includes(6))v+=base
 if(a.includes(10))v+=2*base
 return {v,base,label,extra}
}
function effects(d,age){
 if(!d.powers.length||!d.base||age>530)return
 g.save()
 const u=age/530
 g.globalAlpha=1-u
 for(const p of d.extra){
 g.strokeStyle=p.color;g.lineWidth=2;g.beginPath();g.moveTo(d.x,d.y)
 for(let j=1;j<=8;j++)g.lineTo(d.x+(p.x-d.x)*j/8+(j<8?Math.sin(j*9+age*.02)*5:0),d.y+(p.y-d.y)*j/8)
 g.stroke();g.beginPath();g.arc(p.x,p.y,6+15*u,0,2*pi);g.stroke()
 g.font='bold 14px B';g.fillStyle='white';g.fillText('+'+p.points,p.x,p.y-10-16*u)
 }
 g.translate(d.x,d.y)
 const blast=d.powers.includes(7),fire=d.powers.includes(6)
 for(let j=0;j<32;j++){
 g.save();g.rotate(j*2.4)
 const dist=(1-(1-u)**3)*(blast?64:34)*(.6+.35*Math.cos(j*32))
 g.fillStyle=j%3===0?'#fff':j%2&&fire?'#ffdb3c':upgrades[d.powers[j%d.powers.length]][1]
 g.fillRect(dist,-1.6,3+(1-u)*10,3);g.restore()
 }
 g.restore()
}

const hint='Hold & drag to aim • Release on <em>mint</em> • P to pause'
function hud(){
 renderProgress()
 $('score').textContent=total.toLocaleString('en-GB');$('count').textContent=thrown;$('avg').textContent=thrown?(3*total/thrown).toFixed(1):'—';$('best').textContent=maximum;$('rate').textContent=thrown?Math.round(100*hits/thrown)+'%':'—'
 $('sum').textContent=visit;$('visit').textContent=1+(thrown-darts.length)/3
 $('slots').innerHTML=[0,1,2].map(i=>darts[i]?'<i class=hit>'+darts[i].label+'</i>':'<i>–</i>').join('')
}
function centre(){x=y=targetX=targetY=0;holding=null}
function cancel(){centre();$('tip').innerHTML=hint}
function reset(){
 startRun()
 total=visit=thrown=maximum=hits=clearAt=0;darts=[];flight=null;cancel();hud();$('result').textContent=$('rating').textContent=''
}
$('reset').onclick=()=>{if(!running||practice)restart();else pauseRun()}
window.onkeydown=e=>{
 if(rankingBox.open||modal.open||summary.open||e.repeat)return
 if(e.key==='Escape'){cancel();unlockMouse()}
 if(e.key.toLowerCase()==='t'&&practice)$('tune').click()
 if(e.key.toLowerCase()==='p'){if(breakBox.open)resumeRun();else pauseRun()}
 if(e.key.toLowerCase()==='u')inspectRun()
}
window.onblur=()=>{cancel();unlockMouse()}
function resize(){locationRect=area.getBoundingClientRect();fx.width=fx.height=Math.min(1800,Math.round(locationRect.width*devicePixelRatio))}
new ResizeObserver(resize).observe(area);resize()
// Mouse lock keeps a fresh relative origin on every throw. Touch uses capture.
let freeAim=false,requesting=false
function locked(){return document.pointerLockElement===area}
function unlockMouse(){if(locked())document.exitPointerLock()}
function status(){
 area.style.cursor=freeAim?'crosshair':'none'
 $('pause').title=locked()?'Esc releases mouse · P pauses':'Pause (P)'
}
function directAim(){
 requesting=false;freeAim=true;status()
 if(holding?.mouse)aimAt(holding.lastX,holding.lastY)
}
document.addEventListener('pointerlockerror',directAim)
document.addEventListener('pointerlockchange',()=>{
 requesting=false
 if(locked()){
  freeAim=false
  if(ended||breakBox.open||modal.open||panel.open||document.hidden||!document.hasFocus())unlockMouse()
 }else if(holding?.mouse)cancel()
 status()
})
function steer(dx,dy){
 const bound=Math.max(1,Math.hypot(dx,dy)/232)
 targetX=dx/bound;targetY=dy/bound
}
function aimAt(cx,cy){
 const r=locationRect
 steer(((cx-r.left)/r.width-.5)*520,((cy-r.top)/r.height-.5)*520)
}
function move(e){
 if(!holding)return
 const sensitivity=520/locationRect.width
 if(holding.mouse){
  if(e.type!=='mousemove')return
  if(locked())steer(targetX+e.movementX*sensitivity,targetY+e.movementY*sensitivity)
  else if(freeAim)aimAt(e.clientX,e.clientY)
  else steer((e.clientX-holding.startX)*sensitivity,(e.clientY-holding.startY)*sensitivity)
  holding.lastX=e.clientX;holding.lastY=e.clientY
 }else if(e.pointerId===holding.id)steer((e.clientX-holding.startX)*sensitivity,(e.clientY-holding.startY)*sensitivity)
}
window.addEventListener('mousemove',move)
area.onpointermove=move
function nextVisit(){darts=[];visit=clearAt=0;hud()}
function begin(e,mouse){
 tick()
 if(ended||breakBox.open||waiting||modal.open||panel.open||holding||flight||e.button!==0)return
 if(!running){if(!practice)identity();running=true;stamp=performance.now()}
 if(clearAt)nextVisit()
 centre()
 holding={mouse,id:e.pointerId,start:performance.now(),startX:e.clientX,startY:e.clientY,lastX:e.clientX,lastY:e.clientY}
 if(!mouse)area.setPointerCapture(e.pointerId)
 else if(freeAim||!area.requestPointerLock)directAim()
 else if(!locked()&&!requesting){
  requesting=true
  try{area.requestPointerLock()?.catch(directAim)}catch{directAim()}
 }
 try{ctx??=new AudioContext();ctx.resume()}catch{}
}
area.onmousedown=e=>{if(!e.sourceCapabilities?.firesTouchEvents)begin(e,true)}
area.onpointerdown=e=>{if(e.pointerType!=='mouse'){e.preventDefault();begin(e,false)}}
area.onpointercancel=area.onlostpointercapture=e=>{if(holding?.id===e.pointerId)cancel()}
function aim(t){
 if(!holding)return {ax:0,ay:0,ms:0,miss:0}
 let ms=Math.max(0,t-holding.start),pace=cfg.pace*factor(2),dt=ms%(pace*2)-pace
 let windowMs=cfg.window*factor(3)
 let calm=1-.62*Math.min(ms/pace,1)+Math.min(.7,Math.max(0,ms/pace-1)*.22)
 let wobble=factor(0)*cfg.sway*.16*calm*Math.min(1,ms/150),phase=t*.0046
 // Keep sideways drift visible at release. No hidden random offsets.
 let lateral=factor(0)*factor(5)*cfg.sway*(.13+.16*calm)*Math.min(1,ms/150)
 let ax=x+lateral*(.80*Math.sin(phase*2.08)+.20*Math.sin(phase*3.47))
 let ay=y+wobble*(.58*Math.cos(phase*1.88)+.42*Math.sin(phase*2.41))
 let miss=Math.sign(dt)*Math.max(0,Math.abs(dt)-windowMs/2)/(pace-windowMs/2)
 return {ax,ay,ms,dt,miss}
}
window.addEventListener('mouseup',e=>{if(holding?.mouse&&e.button===0)release()})
area.onpointerup=e=>{if(holding&&!holding.mouse&&holding.id===e.pointerId){move(e);release()}}
function release(){
 tick();if(ended||!holding)return
 let t=performance.now(),{ax,ay,ms,dt,miss}=aim(t)
 let [cx,cy]=offset(),px=(ax-cx)/scale,py=(ay-cy)/scale-44*miss*factor(1)*cfg.error/100
 let clamp=Math.max(1,Math.hypot(px,py)/248)
 flight={powers:activeAt(thrown+1),x:px/clamp,y:py/clamp,t,ms,dt,perfect:!miss}
 centre();tone(650,110,.12,.045)
}
let panX=0,panY=0;function offset(){return [panX,panY]}
function land(d,t){
 const {v,base,label,extra}=impact(d)
 Object.assign(d,{base,label,extra,at:t})
 events.push(label);darts.push(d);total+=v;visit+=v;thrown++;bonus+=v-base
 if(d.perfect)perfects++
 if(label==='T20')hits++
 for(const i of d.powers)nextPower[i]=thrown+period(i)
 let frost=0
 if(!practice&&base&&d.powers.includes(8)&&remaining>0){frost=Math.min(2000,60000-iceUsed);ice+=frost;iceUsed+=frost}
 if(darts.length===3)clearAt=t+1600
 maximum=Math.max(visit,maximum)
 hud();$('result').textContent=label==='MISS'?label:'+'+v
 $('details').textContent=[v>base?base+' + '+(v-base)+' BONUS':'',frost?'2s FREEZE':''].filter(Boolean).join(' · ')
 if(base&&d.powers.length)tone(d.powers.includes(7)?130:1100,d.powers.includes(7)?30:320,.35,.18)
 $('rating').textContent=(d.perfect?'PERFECT':d.dt<0?'EARLY':'LATE')+' · '+Math.round(Math.abs(d.dt))+' ms'
 $('rating').style.color=d.perfect?'#64ffde':'#ffce76'
 $('tip').innerHTML='Held '+Math.round(d.ms)+' ms &nbsp; • &nbsp; '+(d.perfect?'<em>Spot on</em>':d.dt<0?'Hold a little longer':'Release a little sooner')
 tone(240,42,.14,.38);tone(1450,104,.037,.11);if(v>=50)tone(760,1090,.24,.06)
 flight=null;if(remaining<=0)finish();else reward()
}
function dart(a,b,z,angle,alpha){
 g.save();g.translate(a,b);g.rotate(angle);g.scale(z,z);g.globalAlpha=alpha
 function line(x,u,w,col){g.beginPath();g.moveTo(x,0);g.lineTo(u,0);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
 line(0,61,3,'#090813');line(0,60,1.2,'#edebe5');line(13,39,5,'#11101a');line(14,38,3.6,'#b8b5bf')
 for(let i=16;i<38;i+=3)line(i,i+1,4,'#292434')
 for(let dir of [1,-1]){g.beginPath();g.moveTo(52,0);g.lineTo(66,dir*10);g.lineTo(76,dir*8);g.lineTo(80,0);g.closePath();g.fillStyle=dir===1?'#a5052c':'#ff3145';g.fill();g.strokeStyle='#140812';g.lineWidth=1.2;g.stroke()}
 g.restore()
}
let last=performance.now()
function update(t){
 tick(performance.now())
 if(!club||ended||breakBox.open){requestAnimationFrame(update);return}
 let delta=Math.max(0,Math.min(50,t-last));last=t
 if(waiting&&!modal.open&&!panel.open&&(!darts.length||t-darts[darts.length-1].at>430))showCards(false)
 if(modal.open){requestAnimationFrame(update);return}
 if(clearAt&&t>clearAt)nextVisit()
 if(flight&&t-flight.t>=172)land(flight,t)
 const catchup=cfg.drag?1-Math.exp(-delta/(cfg.drag*factor(4))):1
 x+=(targetX-x)*catchup;y+=(targetY-y)*catchup
 let {ax,ay,ms,miss}=aim(t)
 scale+=(1+(holding?cfg.zoom/100:0)-scale)*(1-Math.exp(-delta/88))
 panX=panY=0
 let [ox,oy]=offset()
 board.style.transform='translate('+ox/5.2+'%,'+oy/5.2+'%) scale('+scale+')'
 let s=fx.width/520;g.setTransform(s,0,0,s,260*s,260*s);g.clearRect(-260,-260,520,520)
 g.save();g.translate(ox,oy);g.scale(scale,scale)
 for(let d of darts){
 let age=t-d.at;effects(d,age)
 dart(d.x,d.y,1,.46+Math.sin(age*.08)*.17*Math.exp(-age/85),holding&&Math.hypot(d.x*scale+ox-ax,d.y*scale+oy-ay)<86?.42:1)
 if(age<290){g.strokeStyle='rgba(255,224,125,'+(1-age/290)+')';g.lineWidth=1.8;g.beginPath();g.arc(d.x,d.y,age*.1,0,2*pi);g.stroke()}
 }
 g.restore()
 let f=flight?Math.max(0,(t-flight.t)/172):0
 if(flight){let p=1-(1-f)**2;
 if(flight.powers.length){
 const color=upgrades[flight.powers[0]][1]
 g.save();g.shadowColor=color;g.shadowBlur=14;g.strokeStyle=color;g.lineWidth=5;g.beginPath()
 for(let j=0;j<12;j++){const q=Math.max(0,p-j*.027);g.lineTo(230+(flight.x-230)*q,116+(flight.y-116)*q-54*Math.sin(pi*q))}
 g.stroke();g.restore()
 }
 dart(230+(flight.x-230)*p,116+(flight.y-116)*p-54*Math.sin(pi*p),2.6-1.6*p,.45,1)}
 const used=darts.length+Number(!!flight)
 if($('rack').dataset.used!==String(used)){
 $('rack').dataset.used=used
 Array.from($('rack').children).forEach((el,i)=>el.classList.toggle('spent',i<used))
 }
 if(!flight&&!panel.open&&!ended){
 area.style.cursor=freeAim&&!holding?'crosshair':'none'
 let rad=(holding?10+Math.abs(miss)*38:19)*cfg.size*factor(1)/100,col=holding&&!miss?'#59ffce':'#ffdc68'
 g.save();g.translate(ax,ay)
 for(let pass of [0,1]){
 g.lineWidth=pass?1.55:3.1;g.strokeStyle=pass?col:'#0d0915';g.beginPath();g.arc(0,0,rad,0,2*pi);g.stroke()
 for(let i=0;i<4;i++){g.rotate(pi/2);g.beginPath();g.moveTo(rad-2,0);g.lineTo(rad+4,0);g.stroke()}
 }
 g.fillStyle=col;g.beginPath();g.arc(0,0,2,0,2*pi);g.fill();g.restore()
 if(holding)$('tip').innerHTML=!miss?'<em>RELEASE!</em>':miss<0?'Steady…':'Wait for the next pulse…'
 }
 requestAnimationFrame(update)
}
const club=window.parent===window?null:window.parent.blitzClub
let me='',events=[],round=0,recordKey='',ranking=null,selected='week',pending=null,refreshId=0
function identity(){
 me=club?.player()||''
 recordKey='blitzBest1:'+JSON.stringify(me)
 try{record=Number(localStorage[recordKey])||0}catch{record=0}
 $('pb').textContent=record.toLocaleString('en-GB')
 $('who').textContent=me?'Playing as '+me:'Guest · scores stay on this device'
 $('login').hidden=!!me
}
window.blitzRefresh=()=>{if(starter)identity()}
function newLeagueRun(){
 round++;events=[];pending=null;identity()
 $('saving').textContent='';$('retry').hidden=true
}
function enterBoard(){
 if(!rankingBox.open)rankingBox.showModal()
 readBoard()
}
const rankingBox=$('rankings')
function renderBoard(){
 const host=$('ranks');host.replaceChildren()
 for(const b of $('periods').children)b.setAttribute('aria-pressed',String(b.dataset.period===selected))
 if(!ranking)return
 const rows=ranking.boards[selected]
 $('rangeInfo').textContent=({week:'From '+ranking.week+' · Friday 1pm UK',day:ranking.day+' · UK time',season:'Season '+ranking.season,all:'All completed timed runs'})[selected]
 if(!rows.length)host.textContent='No scores yet. Set the first one!'
 let place=0
 rows.forEach((r,i)=>{
   if(!i||rows[i-1].score!==r.score)place=i+1
   const b=document.createElement('button')
   b.className=r.player===me?'mine':''
   const number=document.createElement('em');number.textContent=place
   const photo=document.createElement('span'),url=club.photo(r.player)
   if(url){const img=document.createElement('img');img.src=url;img.alt='';photo.append(img)}else photo.textContent=r.player[0]
   const name=document.createElement('div');name.textContent=r.player+(r.player===me?' · YOU':'')
   const stats=document.createElement('small');stats.textContent=r.darts+' darts · Best visit '+r.visit;name.append(stats)
   const score=document.createElement('b');score.textContent=r.score.toLocaleString('en-GB')
   b.append(number,photo,name,score)
   if(club.canOpen(r.player)){b.title='Open '+r.player+'’s player card and leave Blitz';b.onclick=()=>club.show(r.player)}
   else b.disabled=true
   host.append(b)
 })
}
async function readBoard(){
 const id=++refreshId
 $('sync').textContent='Updating…'
 renderBoard()
 try{
   const data=await club.list()
   if(id!==refreshId)return
   ranking=data;renderBoard();$('sync').textContent='Tap a player to leave Blitz and open their card.'
 }catch{if(id===refreshId)$('sync').textContent=ranking?'Showing the last update. Refresh to try again.':'Leaderboard unavailable. Try Refresh.'}
}
async function submit(){
 const job=pending
 if(!job||job.busy)return
 job.busy=true;$('saving').textContent='Saving for '+job.player+'…';$('retry').hidden=true
 try{
   const result=await club.save(job.player,job.run)
   if(job.id!==round)return
   ++refreshId;ranking=result;pending=null
   const best=result.boards.all.find(x=>x.player===job.player)
   $('saving').textContent='Saved for '+job.player+' · Club best '+best.score.toLocaleString('en-GB')
   if(rankingBox.open){renderBoard();$('sync').textContent='Updated'}
 }catch(e){
   if(job.id!==round)return
   $('saving').textContent=e.message==='session'?'Not saved. Sign back in as '+job.player+' and retry.':'Not saved to the club. Check your connection and retry.'
   $('retry').hidden=false
 }finally{job.busy=false}
}
function finishLeagueRun(){
 if(!me||practice){$('saving').textContent='Guest run · local score only';return}
 pending={id:round,player:me,run:events.slice()}
 submit()
}
$('retry').onclick=()=>{if(!club.player())club.signIn();else submit()}
$('login').onclick=()=>club.signIn()
$('rankBack').onclick=()=>rankingBox.close()
$('refresh').onclick=readBoard
for(const b of $('periods').children)b.onclick=()=>{selected=b.dataset.period;renderBoard()}
for(const b of document.querySelectorAll('.showBoard'))b.onclick=enterBoard
for(const b of document.querySelectorAll('.exitGame'))b.onclick=()=>club.close()
$('again').onclick=()=>{if(!pending||confirm('Your club score is still pending. Start over anyway?'))restart()}

if(club)restart()
requestAnimationFrame(update)
