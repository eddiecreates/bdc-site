// Season 2 launch and Trophy Room. The host application controls dates and eligibility.
import './cup.js';
import './watch.js';
const icons=`<svg width="0" height="0" class="svgdefs" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><defs>
<symbol id="fill" viewBox="0 0 24 24"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5"/></symbol>
<symbol id="flip" viewBox="0 0 24 24"><path d="M7 7V4c0-.6.5-1 1-1h8c.6 0 1 .5 1 1v3m0 7v6c0 .5-.4 1-1 1H8a1 1 0 0 1-1-1v-6M4 10c-5 3 1 6 8 6 6 0 10-1.4 10-3.6 0-1-1-1.9-2-2.4M4 14v-4l-3 1"/></symbol>
<symbol id="close" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></symbol>
<symbol id="zoom" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7.4"/><path d="m15.5 15.5 5.4 5.4M10 7v6M7 10h6"/></symbol>
<symbol id="rotate" viewBox="0 0 24 24"><path d="M4 9a9 9 0 0 1 16-1.5L21 10m-4 0h4V6M20 15a9 9 0 0 1-16 1.5L3 14m4 0H3v4"/></symbol>
</defs></svg>
`;
const viewerMarkup=`<dialog id="viewer" aria-labelledby="dialogName">
 <div class="modal">
  <div class="modal-header"><h2 id="dialogName">The Timewasters Cup</h2><button class="dismiss" type="button" aria-label="Close"><svg><use href="#close"/></svg></button></div>
  <div class="modal-content">
   <div class="zoom-badge"><timewasters-cup round></timewasters-cup></div>
   <div class="big-watch"></div>
  </div>
  <div class="view-options">
   <div class="modes" role="group" aria-label="Watch angles"><button type="button" data-view="watch">Watch</button><button type="button" data-view="dial">Dial</button><button type="button" data-view="side">Profile</button><button type="button" data-view="caseback">Caseback</button><button type="button" data-view="back">Clasp</button></div>
   <div class="details"><span class="tip"><svg><use href="#rotate"/></svg>Drag to rotate</span><span class="local">Local time <time></time></span></div>
  </div>
  <button class="inspect" id="dialZoom"><svg><use href="#zoom"/></svg><span>Inspect dial</span></button>
 </div>
</dialog>
`;
// Absolute angles in radians. Each object follows a slightly different rhythm.
// The near-centre turn faces the watch towards the viewer and tilts the foil
// into the light. Neither angle changes sign abruptly at the central point.
function trophyPose(kind,time,x,y,hover){
 const t=time,r2=Math.min(1,x*x+y*y);
 const weight=hover*(1-r2)**1.6;
 if(kind==='watch'){
    const sway=.044*Math.sin(.84*t)+.007*Math.sin(1.42*t+.9);
    const turn=-.249+.014*Math.cos(1.12*t)+.18*x*x*x;
    const yaw=.33+sway+weight*turn;
    const tilt=.005*Math.sin(1.02*t+.75)+weight*(.008+.098*y-.026*x);
    return {yaw,pitch:.18+.245*(yaw-.33)+tilt};
 }
 const sway=.053*Math.sin(.74*t+1.06)+.008*Math.sin(1.21*t+.4);
 const yaw=sway+weight*(.218+.018*Math.cos(1.05*t+.64)+.20*x*x*x);
 const pitch=.023*Math.sin(.94*t-.6)+weight*(-.045-.216*y+.052*x);
 return {yaw,pitch};
}


function mount(host,root) {
const events=new AbortController(),{signal}=events;
const $=s=>root.querySelector(s);
const small=$('#prize'),shell=$('.watch-shell');
small.addEventListener('watchready',()=>shell.classList.add('ready'));
// The champion slab uses the same pointer ranges, foil lighting, image
// parallax and 200/240 ms two-stage flip as the club's award display.
const caseBtn=$('.slab3d'),flip=$('#flipCard'),card=$('.pcard'),turner=$('.slab-in');

const reduce=matchMedia('(prefers-reduced-motion:reduce)');
const lightCard=caseBtn ? initCard() : null;
function initCard(){
  const badgeArt=$('.seal timewasters-cup').shadowRoot.querySelector('img').src;
  $('.cup-art').setAttribute('href',badgeArt);
  $('.slab-lab i').style.setProperty('--lg','url("'+badgeArt+'")');
  
  const setSide=back=>{
   caseBtn.classList.toggle('flipped',back);
   caseBtn.setAttribute('aria-pressed',String(back));
   caseBtn.querySelector('.slab-f').setAttribute('aria-hidden',String(back));
   caseBtn.querySelector('.slab-b').setAttribute('aria-hidden',String(!back));
   caseBtn.setAttribute('aria-label',back?'Show front of champion card. Season 2 results to be confirmed.':'Flip the mystery champion card');
   flip.querySelector('span').textContent=back?'Show front':'Flip card';
   $('.glass-card').classList.toggle('reversed',back);
  };
  let turning=false;
  async function flipCard(){
   if(turning)return;
   const back=!caseBtn.classList.contains('flipped');
   if(reduce.matches||!turner.animate){setSide(back);return}
   turning=true;
   const scene=$('.glass-card');
   scene.classList.add('turning');
   const pose=deg=>({transform:'perspective(900px) rotateY('+deg+'deg)'});
   let edge,finish;
   try{
      edge=turner.animate([pose(0),pose(90)],{duration:200,easing:'ease-in',fill:'forwards'});
      await edge.finished;
      setSide(back);
      finish=turner.animate([pose(-90),pose(0)],{duration:240,easing:'ease-out',fill:'both'});
      edge.cancel();
      await finish.finished;
   }finally{
      edge?.cancel();finish?.cancel();
      scene.classList.remove('turning');
      turning=false;
   }
  }
  caseBtn.onclick=flipCard;
  flip.onclick=flipCard;
  caseBtn.onkeydown=e=>{
   if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)flipCard()}
  };
  return (x,y,active)=>{
   const t=x*100,s=y*100,tx=(t-50)/50,ty=(s-50)/50;
   caseBtn.classList.toggle('on',active);
   caseBtn.style.setProperty('--gx',active?t.toFixed(0)+'%':'30%');
   card.classList.toggle('on',active);
   card.classList.toggle('fx-live',active);
   card.querySelector('.pc-shine').style.background='radial-gradient(circle at '+t+'% '+s+'%,rgba(255,255,255,'+(active?.55:.16)+'), transparent 55%)';
   card.querySelector('.pc-depth').style.transform=active?'scale(1.1) translate('+(-(t-50)*.019).toFixed(2)+'%,'+(-(s-50)*.0125).toFixed(2)+'%)':'';
   for(const [k,v] of Object.entries({lx:t,ly:s,tx,ty,lit:active?Math.max(0,1-Math.hypot(t-28,s-22)/85):.5,tilt:active?Math.min(1,Math.hypot(tx,ty)):0}))card.style.setProperty('--'+k,v.toFixed(3));
  };
}

// Interaction uses stationary hit areas, so animated corners don't trigger
// enter/leave feedback and the flip always has its own transform.
const pair=$('.pair')||shell,lean=$('.award-lean'),pivot=$('.card-pivot');
let focus=null,px=0,py=0,visible=false,raf=0,stamp=0,elapsed=0;
const liveCard={yaw:0,pitch:0};
const motionAllowed=()=>!document.querySelector('dialog[open]')&&!reduce.matches&&!document.hidden&&!host.hasAttribute('inspecting')&&host.isConnected;
const clearHover=()=>{
 if(focus==='card')lightCard(.5,.5,false);
 focus=null;px=py=0;
};
function hoverTarget(e){
 if(e.pointerType==='touch'||!motionAllowed())return;
 const overWatch=e.composedPath().includes(small);
 const overCard=caseBtn?.contains(e.target);
 if(!overWatch&&!overCard){clearHover();return}
 const which=overWatch?'watch':'card';
 if(which!==focus)clearHover();
 focus=which;
 const b=(overWatch?shell:lean).getBoundingClientRect();
 const dx=e.clientX-b.left-b.width/2,dy=e.clientY-b.top-b.height/2;
 const clamp=v=>Math.min(1,Math.max(-1,v));
 if(overWatch){
    // Map to the visible dial and bracelet, excluding the transparent margin.
    const angle=parseFloat(getComputedStyle(shell).getPropertyValue('--lean'))*Math.PI/180||0;
    const x=dx*Math.cos(angle)+dy*Math.sin(angle), y=dy*Math.cos(angle)-dx*Math.sin(angle);
    px=clamp((x-.0397*shell.offsetHeight)/(.306*shell.offsetHeight));
    py=clamp((y-.0449*shell.offsetHeight)/(.46*shell.offsetHeight));
 }else{
    const a=(caseBtn.classList.contains('flipped')?3:13)*Math.PI/180;
    const cx=dx*Math.cos(a)+dy*Math.sin(a), cy=dy*Math.cos(a)-dx*Math.sin(a);
    px=clamp((cx+cy*.01746)*2/lean.offsetWidth);
    py=clamp(cy*2/lean.offsetHeight);
    lightCard(.5+.5*px,.5+.5*py,true);
 }
}
pair.addEventListener('pointermove',hoverTarget,{passive:true});
pair.addEventListener('pointerover',hoverTarget,{passive:true});
pair.addEventListener('pointerleave',clearHover);
pair.addEventListener('pointercancel',clearHover);
pair.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')clearHover()},{passive:true});
window.addEventListener('blur',clearHover,{signal});
window.addEventListener('resize',clearHover,{signal});
function swing(now){
 raf=0;
 if(!visible||!motionAllowed())return;
 const dt=stamp?Math.min(64,Math.max(0,now-stamp)):16.67;
 stamp=now;elapsed+=dt*.001;
 const gain=1-Math.exp(-dt/(focus?108:226));
 // A small linked response keeps the two pieces reading as a pair.
 if(pivot && host.hasAttribute('room')){
 const c=trophyPose('card',elapsed,px,py,focus==='card'?1:(focus ? .17 : 0));
 liveCard.yaw+=(c.yaw-liveCard.yaw)*gain;
 liveCard.pitch+=(c.pitch-liveCard.pitch)*gain;
 const transform='perspective(950px) rotateY('+liveCard.yaw.toFixed(6)+'rad) rotateX('+liveCard.pitch.toFixed(6)+'rad)';
 pivot.style.transform=transform;
 }
 const w=trophyPose('watch',elapsed,px,py,focus==='watch'?1:(focus ? .19 : 0));
 small.poseOnStage?.(w,now,!!focus);
 raf=requestAnimationFrame(swing);
}
function syncMotion(){
 if(visible&&motionAllowed()){
    if(!raf){stamp=0;raf=requestAnimationFrame(swing)}
    return;
 }
 cancelAnimationFrame(raf);raf=0;stamp=0;
 clearHover();
 small.pauseStage?.(reduce.matches);
 if(reduce.matches&&pivot){
    pivot.style.removeProperty('transform');
    liveCard.yaw=liveCard.pitch=0;
 }
}
const stageObserver=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;syncMotion()});
stageObserver.observe(pair);
document.addEventListener('visibilitychange',syncMotion,{signal});document.addEventListener('pausecup',syncMotion,{signal});
window.addEventListener('pageshow',syncMotion,{signal});
if(reduce.addEventListener)reduce.addEventListener('change',syncMotion);
else reduce.addListener(syncMotion);

const viewer=$('#viewer'),modes=[...root.querySelectorAll('[data-view]')];
let child,backTo,timer;
const clock=()=>{
 clearTimeout(timer);
 if(!viewer.open)return;
 const now=new Date();
 const s=now.toTimeString().slice(0,8);
 $('.local time').textContent=s;$('.local time').dateTime=s;
 timer=setTimeout(clock,1005-now.getMilliseconds());
};
const mode=name=>modes.forEach(b=>{
 const on=b.dataset.view===name;
 b.classList.toggle('active',on);
 b.setAttribute('aria-pressed',String(on));
});
function fit(){
 if(!host.isConnected||!viewer.open)return;
 const parent=$('.modal-content');
 const size=Math.min(parent.clientWidth,parent.clientHeight)-20;
 viewer.style.setProperty('--square',Math.max(10,size)+'px');
 if(child)child.resize();
}
const badgeZoom=()=>{
 const near=$('.zoom-badge').classList.toggle('closeup');
 $('#dialZoom span').textContent=near?'Full badge':'Inspect dial';
};
$('#dialZoom').onclick=badgeZoom;
$('.zoom-badge').style.cursor='zoom-in';
$('.zoom-badge').onclick=badgeZoom;
const open=(type,b)=>{
 if(viewer.open||!host.isConnected)return;
 backTo=b;
 viewer.dataset.show=type;
 $('.zoom-badge').classList.remove('closeup');
 $('#dialZoom span').textContent='Inspect dial';
 $('#dialogName').textContent=type==='watch'?'The Timewasters Cup':'Season 2 badge';
 viewer.showModal();
 host.setAttribute('inspecting','');document.body.classList.add('cup-modal');syncMotion();
 if(type==='watch'){
  if(!child){
   child=document.createElement('dart-watch');
   child.setAttribute('orbit','');
   child.setAttribute('view','watch');
   child.addEventListener('viewchange',e=>mode(e.detail));
   child.addEventListener('watcherror',()=>{$('.tip').textContent='3D view unavailable in this browser.'});
   $('.big-watch').append(child);
   mode('watch');
  }else child.setView('watch');
  child.focus({preventScroll:true});
 }
 fit(); requestAnimationFrame(fit);clock();
};
root.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>open(b.dataset.open,b));
host.inspect=b=>open('watch',b);
small.addEventListener('inspectwatch',()=>host.inspect(small));
small.setAttribute('role','button');
small.setAttribute('aria-haspopup','dialog');
let touch;
small.addEventListener('pointerdown',e=>{touch=e.isPrimary?{x:e.clientX,y:e.clientY}:null});
small.addEventListener('pointercancel',()=>{touch=null});
small.addEventListener('pointerup',e=>{
  if(touch && Math.hypot(e.clientX-touch.x,e.clientY-touch.y)<3)host.inspect(small);
  touch=null;
});
window.addEventListener('resize',()=>{if(viewer.open)fit()},{signal});
modes.forEach(b=>b.onclick=()=>child.setView(b.dataset.view));
$('.dismiss').onclick=()=>viewer.close();
viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});
viewer.addEventListener('close',()=>{
 if(!host.isConnected)return;
 clearTimeout(timer);
 host.removeAttribute('inspecting');document.body.classList.remove('cup-modal');syncMotion();
 if(backTo?.isConnected)backTo.focus({preventScroll:true});
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&viewer.open)clock()},{signal});
return ()=>{
  events.abort();
  stageObserver.disconnect();
  if(reduce.removeEventListener)reduce.removeEventListener('change',syncMotion);
  else reduce.removeListener(syncMotion);
  cancelAnimationFrame(raf);clearTimeout(timer);
  if(host.hasAttribute('inspecting')){
    host.removeAttribute('inspecting');
    document.body.classList.remove('cup-modal');
    viewer.close();
  }
};
}

const sheet=`<style>*{box-sizing:border-box}
:host{display:block;text-align:left;color-scheme:dark;--gold:#f2c44d;--cream:#f6edda;--coal:#181819;--line:#f2e8d52c;--heavy:italic 900 1em/.97 Kanit,sans-serif}
:host{font:400 16px/1.44 "DM Sans",Arial,sans-serif;color:var(--cream);-webkit-font-smoothing:antialiased}
img{max-width:100%;display:block}a,button{font:inherit;color:inherit;cursor:pointer;text-decoration:none;background:none;border:none;padding:0;-webkit-tap-highlight-color:transparent}
button:focus-visible,a:focus-visible,dart-watch:focus-visible{outline:3px solid #fbcb5b;outline-offset:4px}
button svg,a svg,.tip svg{display:block;stroke:currentColor;stroke-width:1.8;fill:none;stroke-linecap:round;stroke-linejoin:round;width:20px;height:20px}
.svgdefs{position:absolute}
.action,.year,.modal-header,.inspect,.details,.tip,.modes,.local{display:flex;align-items:center}
.modal-header{justify-content:space-between}
@property --ca{syntax: "<angle>"; inherits: false; initial-value: 0deg;}
.is-champ .pc-face{background:conic-gradient(from var(--ca),#b8892c,#fff4c9,#ff9ad5,#f7e08a,#9dffc8,#8ad8ff,#fff4c9,#b8892c)!important;animation:champspin 6s linear infinite}
.is-champ .pc-front .pc-in{box-shadow:0 0 0 .14em #fff4c9,0 0 1.2em #ffe6968c}
.pc-ros{position:absolute;right:.1em;top:.1em;width:5.4em;height:6.75em;z-index:30;filter:drop-shadow(0 .25em .4em rgba(0,0,0,.55));pointer-events:none;transform:rotate(8deg);transform-origin:50% 30%;animation:rossw 4s ease-in-out infinite}
.pc-ros svg{width:100%;height:100%;overflow:visible}
.pc-ros img{position:absolute;left:24%;top:16.5%;width:52%;height:41.5%;object-fit:contain}
.pc-ros b{position:absolute;left:0;right:0;top:27%;text-align:center;font-family:Kanit,sans-serif;font-weight:900;font-style:italic;font-size:1.6em;color:#3a2600}
.slab{position:relative;padding:9px 9px 11px;border-radius:16px;background:linear-gradient(160deg,#fff3,#c8dcff0d 40%,#ffffff1a);border:1.5px solid rgba(235,243,255,.7);box-shadow:inset 0 0 0 4px #ffffff12,inset 0 2px 1px #ffffffa6,inset 0 -4px 8px #0006,0 18px 34px #0009,0 3px #ffffff14;transition:transform .25s ease-out}
.slab.on{transition:transform .08s linear}
.slab .pc-idle{animation:none}
.slab-glare{position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:40;background:linear-gradient(115deg,transparent calc(var(--gx) - 14%),rgba(255,255,255,.5) calc(var(--gx) - 6%),rgba(255,255,255,.07) calc(var(--gx) + 2%),transparent calc(var(--gx) + 8%),transparent calc(var(--gx) + 30%),rgba(255,255,255,.22) calc(var(--gx) + 34%),transparent calc(var(--gx) + 38%))}
.slab-lab{display:flex;align-items:center;gap:8px;margin-bottom:8px;padding:0 10px 0 8px;border-radius:5px;background:#0b0b0d;border:1px solid #c9a23f;color:#f3d67a;font-family:Kanit,sans-serif;font-style:italic;font-weight:800;font-size:12px;letter-spacing:.04em;text-transform:uppercase;line-height:1.1;height:auto;min-height:30px;padding-block:4px}
.slab-lab i{flex:none;width:17px;height:17px;border-radius:50%;box-shadow:0 0 0 2px #0b0b0d,0 0 0 3px #c9a23f}
.slab-lab span{flex:1;min-width:0}
.slab3d{width:min-content}
.slab-lab b{font-weight:900;font-size:16px}
@property --gx{syntax: "<percentage>"; inherits: true; initial-value: 30%;}
.slab3d{position:relative;cursor:pointer;transition:transform .25s ease-out;--gx: 30%;animation:slabsweep 6s ease-in-out infinite alternate}
.slab3d.on{animation:none}
.slab3d.on{transition:transform .08s linear}
.slab-in{position:relative;will-change:transform}
.slab3d .slab{transition:none}
.slab-b{position:absolute;inset:0;opacity:0;pointer-events:none;display:flex;flex-direction:column}
.slab3d.flipped .slab-b{opacity:1;pointer-events:auto}
.slab3d.flipped .slab-f{opacity:0}
.slab3d .pcard{pointer-events:none}
.sb-card{flex:1;min-height:0;overflow:visible;border-radius:10px;background:radial-gradient(120% 80% at 30% 0%,#22262e,#101216 70%);border:2px solid #c9a23f;padding:12px 12px 10px;display:flex;flex-direction:column;gap:2px}
.sb-n{font-family:Kanit,sans-serif;font-weight:900;font-style:italic;text-transform:uppercase;font-size:24px;line-height:1;-webkit-background-clip:text;background-clip:text;color:transparent;padding-right:.08em}
.sb-s{font-size:10px;color:var(--muted);margin:2px 0 6px;letter-spacing:.02em;line-height:1.3}
.sb-r{display:flex;justify-content:space-between;font-size:12px;padding:4px 0;border-top:1px solid #1e222b;color:var(--soft)}
.sb-r b{color:var(--ink)}
.pc-front{overflow:visible!important}
.pc-front>.pc-gloss,.pc-front>.pc-paper,.pc-front>.pc-shine,.pc-front>.pc-sheen{border-radius:inherit}
.pcard{display:block;padding:0;border:0;background:transparent;cursor:pointer;color:var(--ink);text-align:left;font-family:Inter,sans-serif;perspective:1000px}
.pc-idle{width:100%;height:100%;animation:sway 7s ease-in-out infinite}
.pcard.on .pc-idle{animation-play-state:paused}
.pc-card{position:relative;width:100%;height:100%;will-change:transform;transition:transform .5s ease-out}
.pcard.on .pc-card{transition:transform .12s ease-out}
.pc-face{position:absolute;inset:0;overflow:hidden}
.pc-in{position:absolute;inset:.75em;border-radius:.5em;background:#14161c;overflow:hidden;display:flex;flex-direction:column}
.pc-photo{flex:1;position:relative;display:flex;align-items:flex-end;justify-content:center;overflow:hidden;background:#232833}
.has-img .pc-photo{background:transparent}
.pc-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.pc-name{position:relative;padding:.65em .8em .75em}
.has-img .pc-name{background:linear-gradient(to top,#0c0e12eb,#0c0e12b8 65%,#0c0e1200);padding-top:1.4em;margin-top:-.75em}
.pc-n1{font-family:Kanit,sans-serif;font-size:2.8em;letter-spacing:-.01em;font-weight:900;font-style:italic;text-transform:uppercase;line-height:.95;overflow-wrap:anywhere;padding-right:.1em}
.pc-n2{font-family:"Cup Kanit",sans-serif;font-size:.72em;font-weight:300;font-style:italic;text-transform:uppercase;letter-spacing:.08em;color:#c9ced8;margin-top:.15em;line-height:1.15}
.pc-n3{font-family:"Cup Kanit",sans-serif;font-size:.78em;color:var(--muted);margin-top:.2em}
.pc-sheen,.pc-shine{position:absolute;inset:0;pointer-events:none;mix-blend-mode:overlay}
.pc-sheen{background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,var(--sh, .45)) 50%,transparent 65%);background-size:260% 100%;animation:sheen 7s ease-in-out infinite}
.tg .pc-face{animation:tglow 3.2s ease-in-out infinite}
.pc-gloss{position:absolute;inset:0;pointer-events:none;mix-blend-mode:screen;background:linear-gradient(135deg,#ffffff80,#ffffff1f 16%,#fff0 30% 72%,#ffffff2e 88%,#ffffff59)}
.spk{position:absolute;width:1.15em;height:1.15em;background:#fff;clip-path:polygon(50% 0,58% 42%,100% 50%,58% 58%,50% 100%,42% 58%,0 50%,42% 42%);filter:drop-shadow(0 0 .2em #fff);opacity:0;animation:twinkle 2.8s ease-in-out infinite;pointer-events:none;z-index:30}
.tg .pc-n1,.tg .pc-bh{background:var(--nf);background-size:250% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;filter:drop-shadow(0 1px 0 rgba(0,0,0,.65)) drop-shadow(0 0 .35em var(--gc));animation:namefoil 4.5s ease-in-out infinite}
.tg .pc-bh span{-webkit-text-fill-color:#9aa0ad}
.pcard{position:relative}
.tg .pc-name{background-color:var(--tint)}
.tg.has-img .pc-name{background:linear-gradient(to top,var(--tint2) 0%,rgba(12,14,18,.7) 65%,rgba(12,14,18,0) 100%)}
.pc-medal{position:absolute;right:.75em;bottom:.85em;width:2.5em;height:2.5em;filter:drop-shadow(0 .15em .3em rgba(0,0,0,.55))}
.pc-medal svg{width:100%;height:100%;display:block;overflow:visible;animation:rosette 9s ease-in-out infinite}
.pc-frame{position:absolute;inset:0;border-radius:.5em;padding:.13em;background:var(--nf);background-size:250% 100%;-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);pointer-events:none;z-index:25;animation:namefoil 4.5s ease-in-out infinite}
.pc-depth{position:absolute;inset:0;transform:scale(var(--pz, 1.1));transform-origin:50% 26%;animation:depth 7s ease-in-out infinite;will-change:transform}
.pcard.on .pc-depth{animation:none;transition:transform .12s ease-out}
.slab-lab i{background:#fff8e1 var(--lg, none) center/86% no-repeat!important}
.pcard.fx-live .pc-front .pc-in:after{animation:none;opacity:calc(.45 + var(--tilt) * .7);background:radial-gradient(circle at calc(var(--lx) * 1%) calc(var(--ly) * 1%),rgba(255,255,255,.55),rgba(255,255,255,.12) 22%,transparent 42%),linear-gradient(118deg,transparent 35%,rgba(255,255,255,.5) 47%,rgba(255,255,255,.12) 53%,transparent 62%);background-size:100% 100%,280% 280%;background-position:0 0,calc(100% - var(--lx) * 1%) calc(100% - var(--ly) * 1%)}
.pcard.fx-live .pc-front .pc-in{box-shadow:inset calc(var(--tx) * -2px) calc(var(--ty) * -2px) 0 rgba(255,255,255,calc(.15 + var(--tilt) * .4)),inset calc(var(--tx) * 3px) calc(var(--ty) * 3px) 4px rgba(0,0,0,calc(.2 + var(--tilt) * .35))}
.pcard.fx-live .pc-n1{text-shadow:calc(var(--tx) * .05em) calc(var(--ty) * .05em) 0 rgba(255,255,255,.9),calc(var(--tx) * -.07em) calc(var(--ty) * -.07em) 0 rgba(0,0,0,.8),calc(var(--tx) * -.1em) calc(var(--ty) * -.1em) 0 rgba(0,0,0,.45),calc(var(--tx) * -.2em) calc(var(--ty) * -.2em + .06em) .22em rgba(0,0,0,.55)!important}
.pcard.fx-live .pc-medal svg{filter:drop-shadow(calc(var(--tx) * .06em) calc(var(--ty) * .06em) 0 rgba(255,255,255,.9)) drop-shadow(calc(var(--tx) * -.12em) calc(var(--ty) * -.12em) .05em rgba(0,0,0,.7)) drop-shadow(calc(var(--tx) * -.26em) calc(var(--ty) * -.26em + .06em) .3em rgba(0,0,0,.4))}
.pc-n1{text-shadow:0 -.05em 0 rgba(255,255,255,.85),0 .06em 0 rgba(0,0,0,.8),0 .09em 0 rgba(0,0,0,.45),0 .16em .22em rgba(0,0,0,.55)!important}
.pc-n2,.pc-n3{text-shadow:0 -.06em 0 rgba(255,255,255,.4),0 .07em .04em rgba(0,0,0,.8)}
.pc-medal svg{filter:drop-shadow(0 -.06em 0 rgba(255,255,255,.85)) drop-shadow(0 .1em .05em rgba(0,0,0,.7)) drop-shadow(0 .22em .3em rgba(0,0,0,.4))}
.pc-front .pc-in:after{content:"";position:absolute;inset:0;pointer-events:none;z-index:6;mix-blend-mode:soft-light;background:linear-gradient(118deg,transparent 35%,rgba(255,255,255,.5) 47%,rgba(255,255,255,.12) 53%,transparent 62%);background-size:280% 280%;animation:fxSheen 7.5s ease-in-out infinite}
.award-lean{transform-origin:50% 98%}
.award-case :is(.award-lean,.slab3d,.slab-in,.slab-f,.pcard){width:100%!important;height:100%!important;min-width:0;min-height:0}
.award-case .pcard{font-size:clamp(7px,1.56vw,21px)!important;font-size:6.95652174cqw!important;filter:saturate(1.11) contrast(1.065)}
.award-case .slab-f{border:0!important;background:none!important;box-shadow:none!important;padding:0!important;overflow:visible}
.award-case .slab-f :is(.slab-lab,.slab-glare){display:none!important}
.award-case .slab-f .pc-face{border-radius:.98em!important;box-shadow:0 10px 18px #000c,0 2.7px 3px #0009!important}
.award-case .slab-b{border:.75cqw solid #f6d67b!important;background:#221e17!important;border-radius:6.4cqw;padding:3.6cqw}
.award-case .slab-b .slab-lab{min-height:12cqw;margin-bottom:3cqw;gap:3.2cqw;padding:1.6cqw 3.2cqw;font-size:4.8cqw;border-radius:2cqw}
.award-case .slab-lab i{width:6.8cqw;height:6.8cqw;box-shadow:0 0 0 .8cqw #0b0b0d,0 0 0 1.2cqw #c9a23f}
.award-case .slab-lab b{font-size:6.4cqw}
.award-case .sb-card{padding:3.2cqw;border-width:.72cqw;border-radius:4cqw;justify-content:center;background:#181614;min-height:0}
.award-case .sb-n{font-size:9.6cqw}
.award-case .sb-s{font-size:4.35cqw;margin:.8cqw 0 2.4cqw}
.award-case .sb-r{font-size:4.92cqw;padding:2.8cqw 2cqw 2.8cqw 3.6cqw;line-height:1.55}
@keyframes champspin{to{--ca: 360deg}}
@keyframes slabsweep{0%{--gx: -10%}to{--gx: 110%}}
@keyframes depth{0%,to{transform:scale(var(--pz, 1.1)) translate(.55%)}50%{transform:scale(var(--pz, 1.1)) translate(-.55%)}}
@keyframes sway{0%,to{transform:rotateY(-7deg) rotateX(2deg)}50%{transform:rotateY(7deg) rotateX(-2deg)}}
@keyframes sheen{0%,to{background-position:100% 0}50%{background-position:0% 0}}
@keyframes rossw{0%,to{rotate:0deg}50%{rotate:-4deg}}
@keyframes namefoil{0%,to{background-position:100% 0}50%{background-position:0% 0}}
@keyframes rosette{0%,to{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}
@keyframes twinkle{0%,to{opacity:0;transform:scale(.2) rotate(0)}45%{opacity:1;transform:scale(1) rotate(45deg)}60%{opacity:.9;transform:scale(.8) rotate(60deg)}}
@keyframes tglow{0%,to{box-shadow:0 1.2em 2.4em #00000073,0 0 .6em var(--gc)}50%{box-shadow:0 1.2em 2.4em #00000073,0 0 1.7em var(--gc),0 0 .3em var(--gc)}}
@keyframes fxSheen{0%,to{background-position:0% 40%}50%{background-position:100% 60%}}

.award-case{--ink:#f9f6ee;--soft:#d3d5dc;--muted:#c8c8ce;--acc:#e9bf56;--gc:rgba(247,206,90,.7);--tint:rgba(217,182,78,.14);--tint2:rgba(60,46,12,.92);--nf:linear-gradient(110deg,#f7e08a,#fff6c8 25%,#b8892c 45%,#f7e08a 62%,#fff6c8 80%,#f7e08a);position:absolute;isolation:isolate;top:var(--card-top);left:0;container-type:inline-size;width:100%;aspect-ratio:5/7;transform:rotate(6deg) skew(-1deg);transition:transform .24s ease-out}
.slab3d{outline-offset:6px;border-radius:6.4%;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
.card-pivot{position:absolute;inset:0;will-change:transform;pointer-events:none}
.card-pivot .slab-b,.slab3d.flipped .card-pivot .slab-b{pointer-events:none}
.card-reflection{will-change:transform}
.slab3d:focus-visible{outline:3px solid var(--gold)}
.pc-ros svg,.pc-medal svg{fill:initial;stroke:none}
.sb-n{color:var(--acc);-webkit-text-fill-color:var(--acc)}
.sb-s{color:#d3d5dc}
.pc-name{line-height:1.18}
.pc-img{width:97%;height:auto;left:1.5%;top:-2.5%}
.pc-ros{font-size:.75em}
:host([inspecting]) .glass-card *{animation-play-state:paused!important}
@media(max-width:760px){.glass-card .action{left:51%}}
.modal-header h2{font-size:clamp(22px,2.35vw,30px);line-height:1.1}
.inspect{padding:9px 8px 9px 12px;gap:6px;border-radius:6px;color:var(--gold);font-size:14px;font-weight:700}
dialog{margin:auto;padding:0;background:#111815;color:var(--cream);border-radius:16px;border:1px solid #b2985794;overflow:hidden;max-width:none;max-height:none;width:min(850px,95vw);position:fixed;inset:0;box-shadow:0 20px 80px #0009}
dialog:not([open]){display:none}
dialog::backdrop{background:#070908df;backdrop-filter:blur(7px)}
.modal{display:flex;flex-direction:column;height:min(880px,92vh);height:min(880px,92dvh);padding:16px 22px 19px;position:relative;isolation:isolate;background:radial-gradient(ellipse at 50% 47%,#234639,#101412 72%)}
.modal-header{padding:0 0 12px 4px;border-bottom:1px solid #f3e5a827}
.modal-header h2{font-size:clamp(18px,2vw,25px);padding-right:8px}
.dismiss{border-radius:50%;width:42px;height:42px;display:grid;place-items:center;background:#f6efd510;flex:none}
.dismiss:hover{background:#f6efd523}
.dismiss svg{width:24px;height:24px}
.modal-content,.big-watch,.zoom-badge{position:relative;min-height:0;flex:1;display:flex;align-items:center;justify-content:center}
.big-watch{height:100%}
.big-watch dart-watch{height:100%;aspect-ratio:auto}
.zoom-badge{width:var(--square);height:var(--square);overflow:hidden;border-radius:50%;flex:none}
.zoom-badge timewasters-cup{transition:transform .45s cubic-bezier(.15,.7,.3,1)}
.zoom-badge.closeup timewasters-cup{transform:scale(3.08) translate(-12.52%,-10.36%)}
.inspect{position:absolute;bottom:14px;left:17px;min-height:44px}
.modes{justify-content:center;gap:4px;margin:10px 0 20px}
.modes button{font:700 15px "DM Sans",sans-serif;line-height:1.1;border:1px solid var(--line);background:#222724;border-radius:7px;padding:12px 16px;min-height:44px}
.modes button.active{background:var(--gold);color:#0f1814}
.details{justify-content:space-between;gap:10px;padding:0 6px;min-height:34px;color:#d9d4c6;font-size:14px}
.tip,.local{gap:9px}
.tip svg{color:var(--gold)}
.local{margin-left:auto}
time{font:700 20px/1 "Barlow Condensed",sans-serif;letter-spacing:.08em;color:var(--gold);font-variant-numeric:tabular-nums}
[data-show=watch] :is(.zoom-badge,.inspect),[data-show=badge] :is(.big-watch,.modes,.tip){display:none}
@media(max-width:760px){.modal{padding:10px 12px}
 .modal-header{padding:0 0 8px}
 .modes{gap:4px;margin:10px 0}
 .modes button{flex:1;min-width:0;padding:12px 0;font:700 15px "Barlow Condensed",sans-serif}
 .modes button[data-view=caseback]{flex:1.4}
 .details{padding:0 3px;min-height:44px;font-size:13px}
 .tip,.local{gap:5px}
 .inspect{font-size:13px;left:8px;bottom:10px;padding:5px 7px}
}
@media(max-width:366px){
 .intro h2{font-size:6.2vw}
 .intro p{font-size:12px}
 .action{bottom:0;font-size:13px}
 .modal-header h2{font-size:16px}
 .tip svg{display:none}
 .modal .local{font-size:12px}
}
@media(max-height:505px) and (orientation:landscape){
 .modal{padding:6px 10px;height:96vh}
 .modal-header{border:0;position:absolute;inset:5px 4px auto auto;z-index:5}
 .modal-header h2,.details{display:none}
 .modes{margin:3px 0}
 .modes button{min-height:36px;padding:6px 13px}
}
@media(prefers-reduced-motion:reduce){*,*:before,*:after{animation:none!important;transition:none!important}}

:host{--cream:#faf9f1;--gold:#ffcf19;--soft:#bbd1c8;--mint:#a9cbb8;display:block;container-type:inline-size;isolation:isolate;position:relative}
:host(:not([room])) :is(.inroom,.glass-card),:host([room]) .coming{display:none}
.pair{position:absolute;inset:0}
.pair h1{margin:0;pointer-events:none}
.word{display:block;position:absolute;fill:currentColor;stroke:currentColor;stroke-width:12;stroke-linejoin:round;height:22.6%;overflow:visible;color:var(--cream)}
.l1,.l2{left:0}.l3,.l4{right:0}
.l1{width:35.8%;top:6.4%}.l2{width:20.2%;top:31.8%}
.l3{width:36.5%;bottom:31.8%}.l4{width:27.45%;bottom:6.4%}
.gold{color:var(--gold);fill:currentColor}
:host([started]) .l3{width:9%}
:host([started]) .l4{width:25%}
.inroom .l1{width:21.9%}.inroom .l2{width:30%}
.inroom .l3{width:17.5%;right:8%;bottom:31.8%}
.inroom .l4{width:39.35%}
.glass-watch{width:57.5%;aspect-ratio:1;position:absolute;top:49.5%;left:49.9%;transform:translate(-50%,-50%);pointer-events:none;z-index:3;transition:top .65s cubic-bezier(.2,.74,.25,1),left .65s cubic-bezier(.2,.74,.25,1),width .65s cubic-bezier(.2,.74,.25,1)}
.watch-shell{position:absolute;inset:0;--lean:34deg;transform:rotate(var(--lean));transition:transform .65s cubic-bezier(.2,.74,.25,1);user-select:none}
dart-watch,.poster{position:absolute;inset:0;width:100%;height:100%}
.watch-shell dart-watch,.poster{filter:drop-shadow(.45cqw .55cqw .48cqw #0007) drop-shadow(2.6cqw 1.5cqw 1.8cqw #000b)}
.poster{object-fit:contain;pointer-events:none}
.watch-shell:has(dart-watch[ready]) .poster{visibility:hidden}
:host([room]) .glass-watch{width:40%;left:39.4%;top:58%}
:host([room]) .watch-shell{--lean:2deg}
.glass-card{width:24.5%;position:absolute;left:44.25%;top:12%;aspect-ratio:5/7;z-index:2;pointer-events:none;--card-top:0%;animation:arrive .6s cubic-bezier(.3,.7,.15,1) both}
.award-case{transform:rotate(13deg);filter:drop-shadow(1cqw 1.7cqw 1.3cqw #0009)}
.slab3d{pointer-events:auto}
.reversed .award-case{transform:translate(8%,-1%) rotate(3deg)}
.glass-watch:has(+.reversed){z-index:1}
@keyframes arrive{from{transform:translate(-36%,9%) rotate(-13deg) scale(.8);opacity:0}to{transform:none;opacity:1}}
.seal{display:block;position:absolute;right:1.4%;top:6%;width:16.1%;border:none;border-radius:50%;background:#ffce04;cursor:zoom-in;transform:rotate(11deg);transition:transform .32s ease;box-shadow:0 2px 1px #926223,0 .42cqw .42cqw #0006,0 1.1cqw 1.7cqw #01040355;z-index:4}
timewasters-cup{display:block;width:100%;pointer-events:none;aspect-ratio:1}
.countdown{position:absolute;bottom:7.1%;left:0;z-index:5}
.when,.when time{color:var(--cream);font:700 clamp(15px,1.47cqw,30px)/1.1 'Barlow Condensed',sans-serif;letter-spacing:.06em;text-transform:uppercase;white-space:nowrap}
.when{display:flex;align-items:center;gap:.48em;margin-bottom:1.05cqw}
.when i{display:block;width:.22em;height:.22em;background:var(--gold);border-radius:50%}
.when svg{height:1em;width:1em;fill:none;stroke:var(--gold);stroke-width:1.9;stroke-linecap:round}
#cd{display:flex;align-items:center;gap:1.65cqw;margin-left:-.32cqw}
#cd>div{position:relative;display:grid;gap:.51cqw;text-align:center;width:4.92cqw}
#cd b{font:800 4.65cqw/.94 'Barlow Condensed';color:var(--gold);font-variant-numeric:tabular-nums;letter-spacing:-.018em}
#cd div+div:before{content:":";font:700 2.85cqw/1 'Barlow Condensed';position:absolute;right:calc(100% + .825cqw);transform:translateX(50%);top:.45cqw;color:#fff5d8a0}
#cd small{text-transform:uppercase;font:700 clamp(12px,1cqw,19px)/1.2 'DM Sans';color:#bbd1c8;letter-spacing:.09em}
#cd p{margin:.8em 0 0 .2em;color:var(--gold);max-width:24ch;font-size:1.1rem}
.actiontray{position:absolute;left:54%;bottom:7.5%;z-index:5}
.buttons{display:flex;gap:1cqw;align-items:center}
.buttons button{display:flex;align-items:center;gap:.53em;justify-content:center;border:1px solid #f1fff66b;padding:.77em 1.05em;border-radius:100px;backdrop-filter:blur(12px);background:#0b1a14a8;font:700 clamp(14px,1.23cqw,22px)/1.12 'DM Sans';min-height:44px;transition:.18s;white-space:nowrap}
.buttons svg{width:1.35em;height:1.35em;stroke:var(--gold)}
:host([room]) .actiontray{left:0;bottom:7%}
.subtitle{font:800 clamp(25px,3.08cqw,58px)/1 'Barlow Condensed';text-transform:uppercase;margin-bottom:1.4cqw;letter-spacing:-.015em}
.subtitle span{display:block;margin-bottom:.49em;color:var(--gold);font:700 clamp(13px,1.1cqw,20px)/1 'DM Sans';letter-spacing:.145em}
:host([room]) .view{background:var(--gold);color:#08130f;border-color:var(--gold)}
:host([room]) .view svg{stroke:#08130f}
:host([inspecting]) .glass-card *{animation-play-state:paused!important}
.modal-header h2{font:800 clamp(21px,2.3vw,32px)/1 'Barlow Condensed';text-transform:uppercase;margin:0}
dialog{pointer-events:auto}
@media(hover:hover){
 .seal:hover{transform:rotate(3deg) scale(1.055)}
 .buttons button:hover{color:#08130f;background:#ffe275;border-color:#ffe275}
 .buttons button:hover svg{stroke:#08130f}
}
@media(max-width:760px) and (max-aspect-ratio:1.279),(max-aspect-ratio:10/11){
 .word{height:12.6%}
 .l1{width:58.6%;top:4.1%}.l2{width:33.2%;top:18.3%}
 .l3{bottom:34.8%;width:58%}.l4{bottom:20.6%;width:43.6%}
 .glass-watch{width:99%;left:45%;top:41.5%}
 .watch-shell{--lean:36deg}
 .seal{width:27.4%;right:1.8%;top:5.2%}
 .countdown{bottom:3.8%;width:100%;display:flex;flex-direction:column;align-items:center}
 .when,.when time{font-size:clamp(15px,4.5cqw,24px)}
 .when{margin-bottom:1.6cqw}
 #cd{gap:6.8cqw;margin-left:0}
 #cd>div{width:14.1cqw;gap:1.14cqw}
 #cd b{font-size:12.4cqw}
 #cd div+div:before{right:calc(100% + 3.4cqw);font-size:8cqw;top:1.2cqw}
 #cd small{font-size:clamp(12px,3.2cqw,16px)}
 .actiontray{left:1%;bottom:21.5%}
 .buttons{gap:3cqw}
 .buttons button{font-size:clamp(14px,4.2cqw,20px);padding:.75em .91em}
 .inroom .l1{width:38%}.inroom .l2{width:53%}
 .inroom .l3{width:30%;bottom:34.8%;right:14%}
 .inroom .l4{width:69%}
 :host([room]) .glass-watch{width:83%;left:28%;top:45.5%}
 :host([room]) .watch-shell{--lean:0deg}
 .glass-card{top:23%;left:39%;width:45.4%}
 :host([room]) .actiontray{bottom:3.4%;left:0;width:100%;text-align:center}
 .subtitle{font-size:clamp(22px,6.5cqw,39px);margin-bottom:3.6cqw}
 .subtitle span{display:inline;color:var(--gold);letter-spacing:.05em;font:700 .72em 'Barlow Condensed';margin:0}
 .subtitle div{display:inline}
 .subtitle span:after{content:' · '}
 .buttons{justify-content:center}
}
@media(prefers-reduced-motion:reduce){*,*:before,*:after{animation:none!important;transition:none!important}}
@media(min-width:761px) and (min-aspect-ratio:10/11),(max-width:760px) and (min-aspect-ratio:1.28){
 .l3{width:34.85%}
 .inroom .l3{width:16.75%;right:10.5%}
 .inroom .l4{width:37.3%}
 .inroom .l2{width:27.4%}
 :host([room]) .glass-watch{width:37.7%;left:40.9%;top:58%;z-index:1}
 .glass-card{left:46.5%;top:11%;width:23.7%}
}
@media(max-width:760px) and (max-aspect-ratio:1.279),(max-aspect-ratio:10/11){
 .inroom .l3{right:18%}
}
@media(max-width:760px) and (max-aspect-ratio:1.279),(max-aspect-ratio:10/11){
 .word{height:11.65%}
 .l1{width:55%;top:3.8%}.l2{top:16.9%;width:31.1%}
 .l3{width:54.75%;bottom:33.7%}.l4{width:41.15%;bottom:20.6%}
 .glass-watch{width:82%;left:43.5%;top:40.5%}
 .watch-shell{--lean:46deg}
 .inroom .word{height:11.15%}
 .inroom .l1{width:34.4%;top:3.65%}.inroom .l2{width:47.5%;top:16.15%}
 .inroom .l3{width:26.4%;bottom:33.7%;right:18%}
 .inroom .l4{width:62.7%;bottom:21.2%}
 :host([room]) .glass-watch{width:69%;left:23.5%;top:46.5%;z-index:1}
 .glass-card{left:43%;width:39.4%;top:21.25%}
}
@media(min-width:761px) and (min-aspect-ratio:10/11),(max-width:760px) and (min-aspect-ratio:1.28){
 :host(:not([room])) .glass-watch{top:54%;width:55.15%}
 :host(:not([room])) .actiontray{left:55.25%}
}
/* Anchor the lower rim to the right stem of the N. */
.head-crown{position:absolute;z-index:5;left:92.25%;top:73.75%;width:11%;aspect-ratio:1;transform-origin:50% 80%;transform:translate(-50%,-80%) rotate(20deg);cursor:zoom-in;overflow:visible}
.head-crown crown-mount{width:100%;font-size:11cqw}
.head-crown:focus-visible{outline-offset:-1cqw}
@media(hover:hover){.head-crown:hover{filter:brightness(1.1)}}
@media(min-width:761px) and (min-aspect-ratio:10/11),(max-width:760px) and (min-aspect-ratio:1.28){
 .word{height:24.6%}
 .l1{width:40.3%;top:4.5%}.l2{width:22.65%;top:31.45%}
 .l3{width:36.9%;bottom:31.45%}.l4{width:28.1%;bottom:4.5%}
 .inroom .l1{width:23.3%;top:6.4%}
 .inroom .l2{width:30.35%;top:33.15%}
 .inroom .l3{width:22.15%;right:11.25%;bottom:31.4%}
 .inroom .l4{width:39.5%;bottom:4.45%}
 .glass-card{width:24.55%;left:46.6%;top:11.9%}
}
@media(max-width:760px) and (max-aspect-ratio:1.279),(max-aspect-ratio:10/11){
 :host([started]) .l3{width:13.5%}
 :host([started]) .l4{width:38%}
 :host([started]) #cd p{margin:.4em 0 0;text-align:center;font-size:clamp(14px,4.2cqw,19px);max-width:100%}
 .word{height:12.55%}
 .l1{width:60.4%;top:4.7%}.l2{width:34%;top:18.65%}
 .l3{width:55.6%;bottom:33.85%}.l4{width:43%;bottom:20.4%}
 .glass-watch{width:90%;top:40.4%;left:43.8%}
 .inroom .word{height:12.15%}
 .inroom .l1{width:38.1%;top:4.8%}.inroom .l2{width:52.25%;top:18.25%}
 .inroom .l3{width:30%;bottom:34.8%;right:19.6%}
 .inroom .l4{width:68%;bottom:21.1%}
 .head-crown{width:19.25%;top:68.87%;left:86.75%}
 .head-crown crown-mount{font-size:19.25cqw}
 :host([room]) .glass-watch{width:73.5%;left:24.3%;top:46.3%}
 .glass-card{left:41.8%;top:21.8%;width:42.5%}
}
</style>`;
const stage=room=>`<div class="pair">
 <h1 class="coming" aria-label="Season two starts soon"><svg aria-hidden="true" class="word l1" viewBox="0 0 2253 700" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="M0 534V494H104V542Q104 610 161 610Q189 610 203.5 593.5Q218 577 218 540Q218 496 198.0 462.5Q178 429 124 382Q56 322 29.0 273.5Q2 225 2 164Q2 81 44.0 35.5Q86 -10 166 -10Q245 -10 285.5 35.5Q326 81 326 166V195H222V159Q222 123 208.0 106.5Q194 90 167 90Q112 90 112 157Q112 195 132.5 228.0Q153 261 207 308Q276 368 302.0 417.0Q328 466 328 532Q328 618 285.5 664.0Q243 710 162 710Q82 710 41.0 664.5Q0 619 0 534Z"/><path d="M380 0H680V100H490V285H641V385H490V600H680V700H380Z"/><path d="M836 0H985L1099 700H989L969 561V563H844L824 700H722ZM956 468 907 122H905L857 468Z"/><path d="M1142 534V494H1246V542Q1246 610 1303 610Q1331 610 1345.5 593.5Q1360 577 1360 540Q1360 496 1340.0 462.5Q1320 429 1266 382Q1198 322 1171.0 273.5Q1144 225 1144 164Q1144 81 1186.0 35.5Q1228 -10 1308 -10Q1387 -10 1427.5 35.5Q1468 81 1468 166V195H1364V159Q1364 123 1350.0 106.5Q1336 90 1309 90Q1254 90 1254 157Q1254 195 1274.5 228.0Q1295 261 1349 308Q1418 368 1444.0 417.0Q1470 466 1470 532Q1470 618 1427.5 664.0Q1385 710 1304 710Q1224 710 1183.0 664.5Q1142 619 1142 534Z"/><path d="M1522 534V166Q1522 82 1565.0 36.0Q1608 -10 1689 -10Q1770 -10 1813.0 36.0Q1856 82 1856 166V534Q1856 618 1813.0 664.0Q1770 710 1689 710Q1608 710 1565.0 664.0Q1522 618 1522 534ZM1746 541V159Q1746 90 1689 90Q1632 90 1632 159V541Q1632 610 1689 610Q1746 610 1746 541Z"/><path d="M1908 0H2046L2153 419H2155V0H2253V700H2140L2008 189H2006V700H1908Z"/></svg>
<svg aria-hidden="true" class="word l2" viewBox="0 0 1263 700" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="M115 100H0V0H340V100H225V700H115Z"/><path d="M370 0H476L525 538H527L579 0H699L751 538H753L802 0H897L826 700H689L639 228H637L587 700H441Z"/><path d="M929 534V166Q929 82 972.0 36.0Q1015 -10 1096 -10Q1177 -10 1220.0 36.0Q1263 82 1263 166V534Q1263 618 1220.0 664.0Q1177 710 1096 710Q1015 710 972.0 664.0Q929 618 929 534ZM1153 541V159Q1153 90 1096 90Q1039 90 1039 159V541Q1039 610 1096 610Q1153 610 1153 541Z"/></svg>
<svg aria-hidden="true" class="word l3" viewBox="0 0 2194 700" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="M0 534V494H104V542Q104 610 161 610Q189 610 203.5 593.5Q218 577 218 540Q218 496 198.0 462.5Q178 429 124 382Q56 322 29.0 273.5Q2 225 2 164Q2 81 44.0 35.5Q86 -10 166 -10Q245 -10 285.5 35.5Q326 81 326 166V195H222V159Q222 123 208.0 106.5Q194 90 167 90Q112 90 112 157Q112 195 132.5 228.0Q153 261 207 308Q276 368 302.0 417.0Q328 466 328 532Q328 618 285.5 664.0Q243 710 162 710Q82 710 41.0 664.5Q0 619 0 534Z"/><path d="M483 100H368V0H708V100H593V700H483Z"/><path d="M813 0H962L1076 700H966L946 561V563H821L801 700H699ZM933 468 884 122H882L834 468Z"/><path d="M1110 0H1273Q1358 0 1397.0 39.5Q1436 79 1436 161V204Q1436 313 1364 342V344Q1404 356 1420.5 393.0Q1437 430 1437 492V615Q1437 645 1439.0 663.5Q1441 682 1449 700H1337Q1331 683 1329.0 668.0Q1327 653 1327 614V486Q1327 438 1311.5 419.0Q1296 400 1258 400H1220V700H1110ZM1260 300Q1293 300 1309.5 283.0Q1326 266 1326 226V172Q1326 134 1312.5 117.0Q1299 100 1270 100H1220V300Z"/><path d="M1605 100H1490V0H1830V100H1715V700H1605Z"/><path d="M1866 534V494H1970V542Q1970 610 2027 610Q2055 610 2069.5 593.5Q2084 577 2084 540Q2084 496 2064.0 462.5Q2044 429 1990 382Q1922 322 1895.0 273.5Q1868 225 1868 164Q1868 81 1910.0 35.5Q1952 -10 2032 -10Q2111 -10 2151.5 35.5Q2192 81 2192 166V195H2088V159Q2088 123 2074.0 106.5Q2060 90 2033 90Q1978 90 1978 157Q1978 195 1998.5 228.0Q2019 261 2073 308Q2142 368 2168.0 417.0Q2194 466 2194 532Q2194 618 2151.5 664.0Q2109 710 2028 710Q1948 710 1907.0 664.5Q1866 619 1866 534Z"/></svg>
<svg aria-hidden="true" class="word l4" viewBox="0 0 1654 700" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="M0 534V494H104V542Q104 610 161 610Q189 610 203.5 593.5Q218 577 218 540Q218 496 198.0 462.5Q178 429 124 382Q56 322 29.0 273.5Q2 225 2 164Q2 81 44.0 35.5Q86 -10 166 -10Q245 -10 285.5 35.5Q326 81 326 166V195H222V159Q222 123 208.0 106.5Q194 90 167 90Q112 90 112 157Q112 195 132.5 228.0Q153 261 207 308Q276 368 302.0 417.0Q328 466 328 532Q328 618 285.5 664.0Q243 710 162 710Q82 710 41.0 664.5Q0 619 0 534Z"/><path d="M380 534V166Q380 82 423.0 36.0Q466 -10 547 -10Q628 -10 671.0 36.0Q714 82 714 166V534Q714 618 671.0 664.0Q628 710 547 710Q466 710 423.0 664.0Q380 618 380 534ZM604 541V159Q604 90 547 90Q490 90 490 159V541Q490 610 547 610Q604 610 604 541Z"/><path d="M765 534V166Q765 82 808.0 36.0Q851 -10 932 -10Q1013 -10 1056.0 36.0Q1099 82 1099 166V534Q1099 618 1056.0 664.0Q1013 710 932 710Q851 710 808.0 664.0Q765 618 765 534ZM989 541V159Q989 90 932 90Q875 90 875 159V541Q875 610 932 610Q989 610 989 541Z"/><path d="M1151 0H1289L1396 419H1398V0H1496V700H1383L1251 189H1249V700H1151Z"/><path class="gold" d="M1548 594H1654V700H1548Z"/></svg></h1>
 <h1 class="inroom" aria-label="Who takes the crown?"><svg aria-hidden="true" class="word l1" viewBox="0 0 1303 700" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="M0 0H106L155 538H157L209 0H329L381 538H383L432 0H527L456 700H319L269 228H267L217 700H71Z"/><path d="M579 0H689V285H807V0H917V700H807V385H689V700H579Z"/><path d="M969 534V166Q969 82 1012.0 36.0Q1055 -10 1136 -10Q1217 -10 1260.0 36.0Q1303 82 1303 166V534Q1303 618 1260.0 664.0Q1217 710 1136 710Q1055 710 1012.0 664.0Q969 618 969 534ZM1193 541V159Q1193 90 1136 90Q1079 90 1079 159V541Q1079 610 1136 610Q1193 610 1193 541Z"/></svg>
<svg aria-hidden="true" class="word l2" viewBox="0 0 1846 700" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="M115 100H0V0H340V100H225V700H115Z"/><path d="M445 0H594L708 700H598L578 561V563H453L433 700H331ZM565 468 516 122H514L466 468Z"/><path d="M752 0H862V295L1002 0H1112L981 257L1114 700H999L906 388L862 477V700H752Z"/><path d="M1166 0H1466V100H1276V285H1427V385H1276V600H1466V700H1166Z"/><path d="M1518 534V494H1622V542Q1622 610 1679 610Q1707 610 1721.5 593.5Q1736 577 1736 540Q1736 496 1716.0 462.5Q1696 429 1642 382Q1574 322 1547.0 273.5Q1520 225 1520 164Q1520 81 1562.0 35.5Q1604 -10 1684 -10Q1763 -10 1803.5 35.5Q1844 81 1844 166V195H1740V159Q1740 123 1726.0 106.5Q1712 90 1685 90Q1630 90 1630 157Q1630 195 1650.5 228.0Q1671 261 1725 308Q1794 368 1820.0 417.0Q1846 466 1846 532Q1846 618 1803.5 664.0Q1761 710 1680 710Q1600 710 1559.0 664.5Q1518 619 1518 534Z"/></svg>
<svg aria-hidden="true" class="word l3" viewBox="0 0 1082 700" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="M115 100H0V0H340V100H225V700H115Z"/><path d="M392 0H502V285H620V0H730V700H620V385H502V700H392Z"/><path d="M782 0H1082V100H892V285H1043V385H892V600H1082V700H782Z"/></svg>
<svg aria-hidden="true" class="word l4" viewBox="0 0 2443 700" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="M0 538V162Q0 80 41.5 35.0Q83 -10 162 -10Q241 -10 282.5 35.0Q324 80 324 162V236H220V155Q220 90 165 90Q110 90 110 155V546Q110 610 165 610Q220 610 220 546V439H324V538Q324 620 282.5 665.0Q241 710 162 710Q83 710 41.5 665.0Q0 620 0 538Z"/><path d="M376 0H539Q624 0 663.0 39.5Q702 79 702 161V204Q702 313 630 342V344Q670 356 686.5 393.0Q703 430 703 492V615Q703 645 705.0 663.5Q707 682 715 700H603Q597 683 595.0 668.0Q593 653 593 614V486Q593 438 577.5 419.0Q562 400 524 400H486V700H376ZM526 300Q559 300 575.5 283.0Q592 266 592 226V172Q592 134 578.5 117.0Q565 100 536 100H486V300Z"/><path d="M767 534V166Q767 82 810.0 36.0Q853 -10 934 -10Q1015 -10 1058.0 36.0Q1101 82 1101 166V534Q1101 618 1058.0 664.0Q1015 710 934 710Q853 710 810.0 664.0Q767 618 767 534ZM991 541V159Q991 90 934 90Q877 90 877 159V541Q877 610 934 610Q991 610 991 541Z"/><path d="M1143 0H1249L1298 538H1300L1352 0H1472L1524 538H1526L1575 0H1670L1599 700H1462L1412 228H1410L1360 700H1214Z"/><path d="M1722 0H1860L1967 419H1969V0H2067V700H1954L1822 189H1820V700H1722Z"/><path class="gold" d="M2217 473Q2217 436 2228.5 402.5Q2240 369 2271 325Q2307 274 2320.0 237.0Q2333 200 2333 159Q2333 123 2319.0 106.5Q2305 90 2278 90Q2251 90 2237.0 106.5Q2223 123 2223 159V235H2119V166Q2119 81 2160.0 35.5Q2201 -10 2280 -10Q2360 -10 2401.5 35.5Q2443 81 2443 166Q2443 212 2426.5 254.5Q2410 297 2370 350Q2338 393 2325.5 421.5Q2313 450 2313 477V515H2217ZM2212 594H2318V700H2212Z"/></svg></h1>
 ${room ? `<button class="head-crown inroom" aria-label="Inspect the winner’s crown in 3D" aria-haspopup="dialog" title="Inspect crown"><crown-mount aria-hidden="true"></crown-mount></button>` : ''}
 <div class="glass-watch">
   <div class="watch-shell">
    <img src="assets/timewasters/poster.webp" class="poster" alt="" aria-hidden="true" fetchpriority="high">
    <dart-watch id="prize" view="watch" exhibit></dart-watch>
   </div>
 </div>
 ${room ? `<div class="glass-card">
    <div class="award-case">
   
   <div class="award-lean">
   <div class="slab3d" role="button" tabindex="0" aria-pressed="false" aria-label="Flip the mystery champion card">
    <div class="card-pivot"><div class="slab-in">
      <div class="slab slab-f">
       <div class="pcard is-champ tg has-img" data-t="1">
        <div class="pc-idle"><div class="pc-card"><div class="pc-face pc-front">
         <div class="pc-ros" aria-hidden="true"><svg viewBox="0 0 120 150" aria-hidden="true"><defs><linearGradient id="rg-timewasters" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a6a1f"/><stop offset=".35" stop-color="#f7e08a"/><stop offset=".55" stop-color="#fff4c9"/><stop offset=".8" stop-color="#b8892c"/><stop offset="1" stop-color="#f3d67a"/></linearGradient></defs><path d="M44 70 L26 146 L40 136 L50 148 L62 76Z" fill="#0c5a3f" stroke="rgba(0,0,0,.35)" stroke-width="1"/><path d="M76 70 L94 146 L80 136 L70 148 L58 76Z" fill="#0c5a3f" stroke="rgba(0,0,0,.35)" stroke-width="1"/><path d="M44 70 L26 146 L40 136 L50 148 L62 76Z" fill="rgba(255,255,255,.18)"/><polygon points="60.0,6.0 66.0,14.4 74.0,7.8 77.6,17.5 87.0,13.2 88.0,23.5 98.2,21.8 96.5,32.0 106.8,33.0 102.5,42.4 112.2,46.0 105.6,54.0 114.0,60.0 105.6,66.0 112.2,74.0 102.5,77.6 106.8,87.0 96.5,88.0 98.2,98.2 88.0,96.5 87.0,106.8 77.6,102.5 74.0,112.2 66.0,105.6 60.0,114.0 54.0,105.6 46.0,112.2 42.4,102.5 33.0,106.8 32.0,96.5 21.8,98.2 23.5,88.0 13.2,87.0 17.5,77.6 7.8,74.0 14.4,66.0 6.0,60.0 14.4,54.0 7.8,46.0 17.5,42.4 13.2,33.0 23.5,32.0 21.8,21.8 32.0,23.5 33.0,13.2 42.4,17.5 46.0,7.8 54.0,14.4" fill="url(#rg-timewasters)" stroke="#7a5a18" stroke-width="1"/><circle cx="60" cy="60" r="42" fill="#fff8e1" stroke="#b8892c" stroke-width="2"/><defs><clipPath id="cupCrop"><circle cx="60" cy="60" r="41.5"/></clipPath></defs><image class="cup-art" x="17" y="17" width="86" height="86" clip-path="url(#cupCrop)"/><rect x="18" y="90" width="84" height="17" rx="2" fill="#1a1406"/><text x="60" y="102.5" text-anchor="middle" font-family="Kanit,sans-serif" font-weight="900" font-style="italic" font-size="12" letter-spacing="1.5" fill="#f7e08a">CHAMPION</text></svg></div>
         <div class="pc-in">
          <div class="pc-depth" style="animation-delay:-1.4s"><img class="pc-img" src="assets/timewasters/player.webp" alt="Anonymous player with a gold question mark"></div>
          <div class="pc-photo"></div>
          <div class="pc-name">
           <div class="pc-n1">TBC</div><div class="pc-n2">Your face here</div>
           <div class="pc-n3">1st · ? pts</div><div class="pc-medal" aria-hidden="true"><svg viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="first" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7e08a"/><stop offset=".45" stop-color="#fff6c8"/><stop offset=".7" stop-color="#b8892c"/><stop offset="1" stop-color="#f7e08a"/></linearGradient></defs><path d="M39.40 20.00L35.95 22.81L38.23 26.64L34.03 28.10L34.86 32.47L30.41 32.41L29.70 36.80L25.54 35.22L23.37 39.11L20.00 36.20L16.63 39.11L14.46 35.22L10.30 36.80L9.59 32.41L5.14 32.47L5.97 28.10L1.77 26.64L4.05 22.81L0.60 20.00L4.05 17.19L1.77 13.36L5.97 11.90L5.14 7.53L9.59 7.59L10.30 3.20L14.46 4.78L16.63 0.89L20.00 3.80L23.37 0.89L25.54 4.78L29.70 3.20L30.41 7.59L34.86 7.53L34.03 11.90L38.23 13.36L35.95 17.19Z" fill="url(#first)" stroke="rgba(0,0,0,.25)" stroke-width=".6"/><circle cx="20" cy="20" r="11.5" fill="url(#first)" stroke="rgba(255,255,255,.6)" stroke-width="1.2"/><circle cx="20" cy="20" r="9.6" fill="none" stroke="rgba(0,0,0,.18)" stroke-width=".6"/><text x="18.5" y="20" text-anchor="middle" dominant-baseline="central" font-family="Kanit, sans-serif" font-weight="900" font-style="italic" font-size="35" fill="#2b1f05" stroke="url(#first)" stroke-width="2.2" paint-order="stroke" stroke-linejoin="round">1</text></svg></div>
          </div>
          <div class="pc-frame"></div>
         </div>
         <div class="pc-gloss"></div><span class="spk" style="left:calc(3% - .575em);top:calc(14% - .575em);animation-delay:0.40s;animation-duration:2.4s"></span><span class="spk" style="left:calc(96% - .575em);top:calc(30% - .575em);animation-delay:0.77s;animation-duration:2.9s"></span><span class="spk" style="left:calc(2% - .575em);top:calc(63% - .575em);animation-delay:1.14s;animation-duration:3.4s"></span><span class="spk" style="left:calc(97% - .575em);top:calc(78% - .575em);animation-delay:1.51s;animation-duration:2.4s"></span><span class="spk" style="left:calc(45% - .575em);top:calc(1.5% - .575em);animation-delay:1.88s;animation-duration:2.9s"></span><span class="spk" style="left:calc(70% - .575em);top:calc(98.2% - .575em);animation-delay:2.25s;animation-duration:3.4s"></span><span class="spk" style="left:calc(18% - .575em);top:calc(98.5% - .575em);animation-delay:2.62s;animation-duration:2.4s"></span><span class="spk" style="left:calc(88% - .575em);top:calc(2% - .575em);animation-delay:2.99s;animation-duration:2.9s"></span>
         <div class="pc-sheen" style="--sh:.2;animation-delay:-1.4s"></div><div class="pc-shine"></div>
        </div></div></div>
       </div>
      </div>
      <div class="slab slab-b" aria-hidden="true">
       <div class="slab-lab"><i></i><span>Season 2 Champion</span><b>★</b></div>
       <div class="sb-card"><div class="sb-n">TBC</div>
        <div class="sb-s">The Timewasters Cup champion · Season 2 · 2027</div>
        <div class="sb-r"><span>Points</span><b>?</b></div>
        <div class="sb-r"><span>Weeks won</span><b>?</b></div>
        <div class="sb-r"><span>Weeks played</span><b>?</b></div>
        <div class="sb-r"><span>Best week</span><b>?</b></div>
        <div class="sb-r"><span>Points per week</span><b>?</b></div>
       </div><span class="slab-glare"></span>
      </div>
    </div></div>
   </div>
   </div>
  </div></div>` : ''}
 <button class="seal" data-open="badge" aria-label="Inspect The Timewasters Cup badge" aria-haspopup="dialog"><timewasters-cup round></timewasters-cup></button>
 <div class="countdown coming">
  <div class="when"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M8 3v4m8-4v4M3 10h18"/></svg><time></time><i></i><span class="kickoff"></span></div>
  <div id="cd" role="timer" aria-label="Time until Week 1"></div>
 </div>
 <div class="actiontray">
  <div class="inroom subtitle"><span>Season 2</span><div>The Timewasters Cup</div></div>
  <div class="buttons">
   <button data-open="watch" type="button" aria-haspopup="dialog" class="view"><svg viewBox="0 0 24 24"><path d="m12 2 9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5"/></svg><span>View in 3D</span></button>
   <button type="button" id="flipCard" class="inroom"><svg><use href="#flip"/></svg><span>Flip card</span></button>
  </div>
 </div>
</div>
`;
const startedA=`<svg aria-hidden="true" class="word l3" viewBox="0 0 490 700" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="M0 0H110V700H0Z"/><path d="M162 534V494H266V542Q266 610 323 610Q351 610 365.5 593.5Q380 577 380 540Q380 496 360.0 462.5Q340 429 286 382Q218 322 191.0 273.5Q164 225 164 164Q164 81 206.0 35.5Q248 -10 328 -10Q407 -10 447.5 35.5Q488 81 488 166V195H384V159Q384 123 370.0 106.5Q356 90 329 90Q274 90 274 157Q274 195 294.5 228.0Q315 261 369 308Q438 368 464.0 417.0Q490 466 490 532Q490 618 447.5 664.0Q405 710 324 710Q244 710 203.0 664.5Q162 619 162 534Z"/></svg>`,startedB=`<svg aria-hidden="true" class="word l4" viewBox="0 0 1591 700" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="M0 0H110V285H228V0H338V700H228V385H110V700H0Z"/><path d="M390 0H690V100H500V285H651V385H500V600H690V700H390Z"/><path d="M742 0H905Q990 0 1029.0 39.5Q1068 79 1068 161V204Q1068 313 996 342V344Q1036 356 1052.5 393.0Q1069 430 1069 492V615Q1069 645 1071.0 663.5Q1073 682 1081 700H969Q963 683 961.0 668.0Q959 653 959 614V486Q959 438 943.5 419.0Q928 400 890 400H852V700H742ZM892 300Q925 300 941.5 283.0Q958 266 958 226V172Q958 134 944.5 117.0Q931 100 902 100H852V300Z"/><path d="M1133 0H1433V100H1243V285H1394V385H1243V600H1433V700H1133Z"/><path class="gold" d="M1485 594H1591V700H1485Z"/></svg>`;

const crownView=`<style>
#jewel{width:min(760px,94vw);max-height:95svh;overflow:auto;overscroll-behavior:contain;padding:0 clamp(14px,3vw,24px) 21px;background:radial-gradient(ellipse at center,#284939,#11261d 65%,#0b1713);border-color:#ccf8dc36}
#jewel .dh{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #ccf8dc36;padding:16px 0}
#jewel h2{font:800 clamp(22px,4vw,36px)/1 'Barlow Condensed',sans-serif;text-transform:uppercase;margin:0}
#jewel .dh button{font-size:1.8rem;width:44px;height:44px;border-radius:50%;background:#ffffff0f}
#jewel .model{width:100%;height:min(64svh,75vw,620px)}
#jewel bdc-crown{display:block;position:relative;width:100%;height:100%}
.cr-controls{border-top:1px solid #ccf8dc36;padding-top:16px;display:flex;align-items:center;gap:clamp(4px,1vw,9px);flex-wrap:wrap}
.cr-controls span{margin-right:auto;font-size:clamp(14px,2.8vw,16px);color:#a5c6b7}
.cr-controls button{font-weight:700;font-size:1.32rem;border:1px solid #ccf8dc36;min-width:44px;height:44px;border-radius:50%}
.cr-controls button.reset{border-radius:30px;font-size:.96rem;padding:0 15px}
.cr-controls button:hover{background:var(--gold);color:#112318}
.flat .cr-controls button{display:none}
</style><dialog id="jewel" aria-labelledby="crownLabel">
 <div class="dh"><h2 id="crownLabel">The winner’s crown</h2><button aria-label="Close">×</button></div>
 <div class="model"></div>
 <div class="cr-controls"><span>Drag to rotate</span><button class="minus" aria-label="Zoom out">−</button><button class="plus" aria-label="Zoom in">+</button><button class="reset">Reset</button></div>
</dialog>`;

function bindCrown(host,root){
  const button=root.querySelector('.head-crown'),dialog=root.getElementById('jewel');
  let gold;
  button.disabled=true;
  import('./crown.js').then(()=>{button.disabled=false}).catch(()=>{
    button.outerHTML='<span class="head-crown inroom"><img alt="" src="assets/timewasters/crown-render.webp"></span>';
  });
  button.onclick=()=>{
    if(!gold){
      gold=document.createElement('bdc-crown');
      const status=dialog.querySelector('.cr-controls span');
      gold.addEventListener('fallback',()=>{dialog.classList.add('flat');status.textContent='Studio render'});
      gold.addEventListener('ready',()=>{dialog.classList.remove('flat');status.textContent='Drag to rotate'});
      dialog.querySelector('.model').append(gold);
      dialog.querySelector('.reset').onclick=()=>gold.reset();
      dialog.querySelector('.plus').onclick=()=>gold.zoomBy(1.2);
      dialog.querySelector('.minus').onclick=()=>gold.zoomBy(1/1.2);
    }else gold.reset();
    host.setAttribute('inspecting','');
    document.body.classList.add('cup-modal');
    document.dispatchEvent(new Event('pausecup'));
    dialog.showModal();
    gold.focus({preventScroll:true});
  };
  dialog.querySelector('.dh button').onclick=()=>dialog.close();
  dialog.onclick=e=>{
    if(e.target===dialog&&(e.offsetX<0||e.offsetY<0||e.offsetX>=dialog.offsetWidth||e.offsetY>=dialog.offsetHeight))dialog.close();
  };
  dialog.onclose=()=>{
    if(!host.isConnected)return;
    host.removeAttribute('inspecting');
    document.body.classList.remove('cup-modal');
    document.dispatchEvent(new Event('pausecup'));
    button.focus({preventScroll:true});
  };
}

class TimewastersSplash extends HTMLElement{
  connectedCallback(){
    if(this.cleanup)return;
    const root=this.shadowRoot||this.attachShadow({mode:'open'});
    const room=this.hasAttribute('room');
    root.innerHTML=sheet+icons+stage(room)+viewerMarkup+(room?crownView:'');
    if(room){
      root.querySelector('.countdown').remove();
      bindCrown(this,root);
    }else{
      const date=this.getAttribute('start');
      const bar=root.querySelector('.when');
      if(date){
        const zone='Europe/London',d=new Date(date);
        const time=bar.querySelector('time');
        time.dateTime=date;
        time.textContent=d.toLocaleDateString('en-GB',{timeZone:zone,weekday:'short',day:'numeric',month:'short',year:'numeric'}).replace(/,/g,'');
        bar.querySelector('.kickoff').textContent=d.toLocaleTimeString('en-GB',{timeZone:zone,hour:'numeric',hour12:true,timeZoneName:'short'}).replace(/^0/,'');
      }else bar.textContent='Start date to be confirmed';
      if(this.hasAttribute('started')){
        const h=root.querySelector('h1.coming');
        h.setAttribute('aria-label','Season two is here');
        h.querySelector('.l3').outerHTML=startedA;
        h.querySelector('.l4').outerHTML=startedB;
      }
    }
    this.cleanup=mount(this,root);
    this.replaceChildren();
  }
  disconnectedCallback(){
    const jewel=this.shadowRoot?.getElementById('jewel');
    if(jewel?.open)jewel.close();
    this.cleanup?.();this.cleanup=null;
  }
}
customElements.define('timewasters-splash',TimewastersSplash);
