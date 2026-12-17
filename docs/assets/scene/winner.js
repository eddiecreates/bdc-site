// From the owner's handoff (16 Dec 2026). Site change: onTilt(v) tells the page the card's angle each frame (-1..1) so the
// real card's foils follow it.
import {startTrophy} from './engine.js'
const asset=f=>new URL(f,import.meta.url).href
export async function mountWinner(host,{name,week,seasonColour,auto=true,onTilt}={}){
 const root=host.shadowRoot||host.attachShadow({mode:'open'})
 root.innerHTML='<link rel="stylesheet" href="'+asset('stage.css')+'">'+`<div class=stage><div class=bolt aria-hidden=true></div><div class=ground aria-hidden=true><i></i></div><div class=card><slot></slot></div>
<div class=cup><div class="halo wide"></div><div class=halo></div><div class="halo rim"></div><div class=contact></div><div class=metal></div></div></div>
`
 const cup=root.querySelector('.cup'),card=root.querySelector('.card'),metal=root.querySelector('.metal')
 // contact shadow as SVG (site, 16 Dec 2026): the CSS clip-path + blur version left a sliver on iPhone Safari.
 // Blur matches the original: .29cqw on the footprint, plus a 4% larger copy at ~.49cqw (1 unit = .55cqw across, .825cqw down)
 const SV='http://www.w3.org/2000/svg',contact=root.querySelector('.contact')
 contact.innerHTML='<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><filter id="cs1" filterUnits="userSpaceOnUse" x="-20" y="-20" width="140" height="140"><feGaussianBlur stdDeviation=".53 .35"/></filter><filter id="cs2" filterUnits="userSpaceOnUse" x="-20" y="-20" width="140" height="140"><feGaussianBlur stdDeviation=".9 .6"/></filter></defs><polygon class="f2" fill="#000" filter="url(#cs2)"/><polygon class="f1" fill="#040201" filter="url(#cs1)"/></svg>'
 const f1=contact.querySelector('.f1'),f2=contact.querySelector('.f2')
 function footPts(p){
  f1.setAttribute('points',p.map(([u,v])=>u.toFixed(2)+','+v.toFixed(2)).join(' '))
  const cx=p.reduce((a,[u])=>a+u,0)/p.length
  f2.setAttribute('points',p.map(([u,v])=>(cx+(u-cx)*1.04).toFixed(2)+','+(94+(v-94)*1.04+.1).toFixed(2)).join(' '))
 }
 footPts([[17,93],[72,91],[84,96],[31,99]])
 let gpu=null,x=0,raf,phase=0,last=0,visible=false,playing=auto
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const profiles=[[258,1.15,1],[92,4,.51],[139,2.1,.65],[186,1.1,.86],[245,1.65,1],[196,2.9,.92],[76,3.6,.48],[127,2.6,.62],[128,1.4,.84],[205,1.1,.76],[81,3,.48],[103,1.9,.55]];
const spots=[[408,154,-.65,1],[253,328,-1,.68],[357,488,-.25,.8],[525,290,.15,.92],[748,247,.88,1],[232,507,-.9,.89],[505,1206,.03,.55],[785,512,.67,.88],[301,1212,-.48,.62],[722,1209,.8,.74],[244,1456,-.82,.43],[780,1457,.55,.47]].map(([x,y,peak,gain],i)=>{
 let dot=document.createElement('i');dot.className='bloom';
 let [length,width,shine]=profiles[i];dot.style.setProperty('--length',length+'%');dot.style.setProperty('--thick',width+'%');dot.style.setProperty('--shine',shine);dot.style.left=x/10.24+'%';dot.style.top=y/15.36+'%';cup.querySelector('.metal').append(dot);return {dot,peak,gain,x0:x,y0:y,z:[125,72,86,236,133,0,151,0,150,150,187,187][i]}
});
 function render(v){
 x=v;onTilt&&onTilt(v);card.style.transform='rotateY('+v*14+'deg) rotateZ('+(6+v*1.4)+'deg)';card.style.setProperty('--slide',v*60+'%')
 const a=6*v*Math.PI/180;gpu?.draw(a*180/Math.PI)
 
 if(gpu){
 const pts=[[-2.68,-2.68],[2.68,-2.68],[2.68,2.68],[-2.68,2.68]].map(([u,w])=>gpu.project(u,-7.97,w));
 cup.style.setProperty('--foot','polygon('+pts.map(([u,v])=>u+'% '+(v+.44)+'%').join(',')+')');
 footPts(pts.map(([u,v])=>[u,v+.44]));
 }
 for(const {dot,peak,gain,x0,z,y0} of spots){
 if(gpu){const [sx,sy]=gpu.project((x0-512)*14.48/1536,(768-y0)*14.48/1536-1.28+.078*z*14.48/1536,z*14.48/1536);dot.style.left=sx+'%';dot.style.top=sy+'%'}
 const dist=(v-peak)/.38;dot.style.opacity=Math.min(1,1.1*gain*Math.exp(-dist*dist));dot.style.setProperty('--drift',Math.max(-5,Math.min(5,dist*4))+'%')}
}

 function setWinner(data){
   name=data.name??name;week=data.week??week;seasonColour=data.seasonColour??seasonColour
   host.style.setProperty('--season-accent',/^#[0-9a-f]{6}$/i.test(seasonColour)?seasonColour:'#ffca08')
   const n=String(name||'Winner').trim()
   host.setAttribute('aria-label',n+' · Week '+week)
   gpu?.label(n,week);render(x)
 }
 // site (owner, 17 Dec 2026): a slower sway, and steer(t) lets the page take over: the scene eases towards t (-1..1)
 // while it is set, and steer(null) hands back to the sway from wherever it is, with no jump
 let aim=null
 function loop(now){
  const dt=last?Math.min(65,now-last):0;last=now
  if(aim==null){phase+=dt*.00042;const s=Math.sin(phase);render(Math.abs(s-x)>.002?x+(s-x)*Math.min(1,dt*.004):s)}
  else{render(x+(aim-x)*Math.min(1,dt*.006));phase=Math.asin(Math.max(-1,Math.min(1,x)))}
  raf=requestAnimationFrame(loop)}
 function steer(t){aim=t==null?null:Math.max(-1,Math.min(1,t))}
 function sync(){cancelAnimationFrame(raf);last=0;if(reduced.matches)render(0);else if(visible&&playing&&gpu)raf=requestAnimationFrame(loop)}
 function play(enabled){playing=enabled;sync()}
 function rotate(yaw){play(false);render(reduced.matches?0:Math.min(1,Math.max(-1,yaw)))}
 function fallback(){metal.classList.add('poster');gpu?.canvas.remove();gpu?.dispose();gpu=null;sync();render(0)}
 try{
   const res=await fetch(asset('BDC-Gold.glb'))
   if(!res.ok)throw Error('Missing trophy')
   gpu=await startTrophy(await res.arrayBuffer())
   metal.prepend(gpu.canvas);gpu.canvas.addEventListener('webglcontextlost',fallback)
   gpu.label(String.fromCharCode(8203),0);gpu.draw(0)
   cup.style.setProperty('--art','url("'+gpu.canvas.toDataURL('image/webp',.75)+'")')
 }catch(error){console.warn(error);fallback()}
 setWinner({})
 const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()})
 observer.observe(host);reduced.addEventListener('change',sync)
 function destroy(){cancelAnimationFrame(raf);observer.disconnect();reduced.removeEventListener('change',sync);gpu?.dispose();root.replaceChildren()}
 return {setWinner,rotate,play,steer,destroy}
}