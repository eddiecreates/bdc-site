(()=>{
'use strict';
const stats=[['3-dart average','501.00'],['Highest finish','502'],['Checkout rate','126%'],['Career 180s','26,000,026'],['Eight-darters','3'],['Darts weight','26 kg'],['Favourite double','D26'],['Biggest rival','Maths']];
const card=()=>`<button class="alien pcard has-img" data-t="0" type="button" aria-label="Flip Bodge’s card" aria-pressed="false">
<span class="pc-idle"><span class="pc-card">
<span class="face26 obverse pc-face pc-front">
<span class="space26 pc-in">
<span class="pc-depth"><span class="planet26"></span></span>
<svg class="sky26" viewBox="0 0 210 294" aria-hidden="true">
<g stroke="#f4e7bd" fill="none" opacity=".76"><ellipse cx="105" cy="116" rx="135" ry="35" transform="rotate(-32 105 116)"/><ellipse cx="105" cy="116" rx="129" ry="30" transform="rotate(-32 105 116)"/></g>
<g fill="#fff1ca">${[[16,68,1],[85,17,.65],[185,47,.8],[175,167,1],[35,204,.8],[195,118,.55],[25,33,.55],[46,50,.45]].map(([x,y,z])=>`<path transform="translate(${x} ${y}) scale(${z})" d="M0 -8 Q1 -1 6 0 Q1 1 0 8 Q-1 1 -6 0 Q-1 -1 0 -8"/>`).join('')}</g>
<g transform="translate(170 16) rotate(-13) scale(.83)" fill="#f7ebcb"><path d="M-9 -2 A9 8 0 0 1 9 -2Z"/><ellipse rx="18" ry="3" cy="1"/><path d="M-10 5Q0 11 10 5Z"/></g>
</svg>
<span class="badge26">✦ 026</span>
<span class="emb"><img class="art26" src="assets/club/Bodge-26-card.svg" alt=""></span>
<span class="pc-photo"></span>
<span class="pc-name"><span class="pc-n1" style="font-size:2.80em">Bodge</span><span class="pc-n2">Bodginald Keith McFlight</span><span class="pc-n3">26th · 26 pts</span><span class="pc-pr" title="Club rating"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>26,026</span></span>
</span>
<span class="pc-shine"></span><span class="star26">★</span></span>
<span class="face26 reverse pc-face pc-back" aria-hidden="true"><span class="file26">
<span class="serial26">Area 26 <i>026 / 001</i></span>
<b>BODGE</b><em>Classified</em>
<span class="stats26">${stats.map(([a,b])=>`<span>${a}<strong>${b}</strong></span>`).join('')}</span>
<span class="quote26">Career defeats <i>REDACTED</i></span>
<small>Independently verified by Bodge.</small>
</span><span class="pc-shine"></span></span></span></span></button>`;
window.area26={slot:width=>`<div class="sl special26" style="--alien-w:${width}px">${card()}<button type="button" data-bfile class="sl-full">Open file 026</button></div>`};
function openFile(){
 if(document.querySelector('.case26'))return;
 const d=document.createElement('dialog');
 d.className='case26';d.setAttribute('aria-labelledby','caseTitle');
 d.innerHTML=`<button type="button" class="close26" aria-label="Close file">×</button>
 <div class="open26"><div class="sample26">${card()}<button type="button" class="flip26">Flip card</button></div>
 <div class="bio26"><div class="stamp26">Area 26 &nbsp; / &nbsp; Classified</div>
 <h2 id="caseTitle">Bodginald Keith<br>McFlight</h2>
 <p>Found behind a Wetherspoons fruit machine in 1996. Claims he invented darts 4,000 years before the invention of arms.</p>
 <h3>Career highlights</h3>
 <ul><li>Checked out 501 in two darts. Kept the third as a souvenir.</li><li>Hit a 180 in a bull-off. Lost the bull-off.</li><li>Banned from Lakeside for bending spacetime.</li></ul>
 <small>Under investigation by the DRA, NASA and Kent County Council.</small></div></div>`;
 document.body.append(d);d.addEventListener('close',()=>d.remove());
 d.onclick=e=>{if(e.target===d||e.target.closest('.close26'))d.close()};
 d.showModal();
}
const esc=x=>String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const emph=x=>'<strong>'+esc(x)+'</strong>';
function facts(weeks){
 const people=new Map();
 for(const w of weeks) for(const r of w.r){
  if(!people.has(r.p))people.set(r.p,{p:r.p,points:0,wins:0,second:0,third:0,played:0,bonus:0});
  const a=people.get(r.p);a.played++;a.points+=+r.tot;a.wins+=+(r.f===1);a.second+=+(r.f===2);a.third+=+(r.f===3);a.bonus+=(+r.tv||0)+(+r.fp||0)
 }
 const all=[...people.values()],best=k=>all.slice().sort((a,b)=>b[k]-a[k])[0];
 const list=[],two=best('second'),bronze=best('third'),att=best('played'),top=best('bonus');
 if(two?.second>1)list.push(emph(two.p)+' finished second '+emph(two.second+' times')+'. Practically a season ticket to the runner-up spot.');
 if(bronze?.third>1)list.push(emph(bronze.p)+' took bronze '+emph(bronze.third+' times')+'. Enough for a small statue of me.');
 if(top?.bonus>0)list.push(emph(top.p)+' picked up '+emph(top.bonus)+' bonus point'+(top.bonus===1?'':'s')+'. I’ve asked for mine in cash.');
 if(att)list.push(emph(att.p)+' turned up for '+emph(att.played+' of '+weeks.length)+' weeks. HR thinks it was a recurring meeting.');
 if(all.length)list.push(emph(all.reduce((s,r)=>s+r.points,0))+' league points handed out. Still waiting for my appearance fee.');
 return list.length?list:['No darts thrown yet. I’m currently joint top.'];
}
function pair(weeks,a,b){
 let w=0,l=0,t=0;
 for(const night of weeks){const x=night.r.find(r=>r.p===a),y=night.r.find(r=>r.p===b);if(!x?.f||!y?.f)continue;
 if(x.f<y.f)w++;else if(y.f<x.f)l++;else t++}
 return {a,b,w,l,t,n:w+l+t}
}
function bogey(weeks,who){
 const names=[...new Set(weeks.flatMap(w=>w.r.map(r=>r.p)))];
 const matches=(who?[who]:names).flatMap(a=>names.filter(b=>a!==b).map(b=>pair(weeks,a,b))).filter(x=>x.n>=5&&x.l>x.w).sort((a,b)=>(b.l-b.w)-(a.l-a.w)||b.n-a.n);
 const m=matches[0];return m?emph(m.b)+' finished above '+emph(m.a)+' in '+emph(m.l+' of '+m.n)+' shared weeks. '+(m.w?'That’s starting to look personal.':'Has anyone tried switching seats?'):null;
}
function strip(label,body,pose='Showboat'){
 const el=document.createElement('aside');el.className='note26';
 el.innerHTML=`<button type="button" data-bfile aria-label="Open Bodge’s card" class="bodge-print"><img src="assets/club/Bodge-${pose}.svg" alt=""></button><div><b>${label}</b><p>${body}</p></div>`;return el;
}
function season(){return window.BDC?.L?.nights||[]}
let factNo=Math.floor(Math.random()*5),opened=false;
function tip(){
 let tip=document.querySelector('.quip26');
 if(!tip){tip=document.createElement('aside');tip.className='quip26';tip.innerHTML='<button class="close26" aria-label="Close">×</button><b>Bodge knows</b><p aria-live="polite"></p><button class="more26">Another one</button>';document.body.append(tip);tip.querySelector('.close26').onclick=()=>tip.remove();tip.querySelector('.more26').onclick=()=>window.area26.tip()}
 const list=facts(season());tip.querySelector('p').innerHTML=list[factNo++%list.length];
}
window.area26.tip=tip;
document.addEventListener('click',e=>{
 const x=e.target.closest('button');
 if(!e.target.closest('.quip26,.btip'))document.querySelector('.quip26')?.remove();
 if(!x)return;
 if(x.matches('[data-bfile]'))openFile();
 if(x.matches('.btip'))tip();
 if(x.matches('.flip26'))x.parentNode.querySelector('.alien').click();
});
new MutationObserver(changes=>{
 for(const {target:c} of changes){
  if(!c.matches('.alien'))continue;
  const back=c.dataset.flip==='1';
  c.setAttribute('aria-pressed',String(back));
  c.setAttribute('aria-label',back?'Bodge stats. Flip to front':'Flip Bodge’s card');
  c.querySelector('.obverse').setAttribute('aria-hidden',String(back));
  c.querySelector('.reverse').setAttribute('aria-hidden',String(!back));
 }
}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['data-flip']});
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelector('.quip26')?.remove()});
function decorate(){
 const app=document.querySelector('#app');if(!app)return;
 const weeks=season();
 if(!weeks.length&&location.hash==='#deck'&&app.querySelector('h1')&&!app.querySelector('.special26')){
  const pre=document.createElement('section');pre.className='pre26';
  pre.innerHTML='<div><h2 class="pg-t wk-t">First in the deck</h2><p>Everyone else is warming up. Keith’s already claimed 26 titles.</p></div>'+window.area26.slot(210);
  app.prepend(pre);
 }
 if(location.hash!=='#deck')app.querySelector('.pre26')?.remove();
 if(!opened&&app.querySelector('.special26')&&new URLSearchParams(location.search).get('file')==='26'){opened=true;openFile()}
 for(const p of app.querySelectorAll('.wr-b p:not([data-print])')){
  p.dataset.print='yes';
  const parts=p.textContent.split(/(\b(?:1[0-8]\d|[1-9]\d|501|301|bull-off|play-off)\b)/gi);
  p.replaceChildren(...parts.map((word,i)=>{if(!(i%2))return word;const strong=document.createElement('strong');strong.textContent=word;return strong}));
 }
 for(const line of app.querySelectorAll('.fn-why:not([data-fact]),.cov-sum:not([data-fact])')){
  line.dataset.fact='yes';
  if(line.childElementCount)continue;
  const bits=line.textContent.split(/(\b\d+(?:\.\d+)?(?: (?:points?|weeks?|wins?|pts|podiums?))?\b)/gi);
  line.replaceChildren(...bits.map((str,i)=>{if(i%2===0||i>5)return str;const el=document.createElement('strong');el.textContent=str;return el}));
 }
 const board=app.querySelector('.record-board');
 if(board&&!board.querySelector('.note26'))board.append(strip('Records nobody asked for',facts(weeks)[0],'Head'));
 const cup=app.querySelector('.tr .tr-l');
 if(cup&&!cup.parentNode.querySelector('.note26')){const fact=bogey(weeks);if(fact)cup.after(strip('Bogey of the season',fact,'Head'))}
 const duo=app.querySelector('.tp-vs');
 if(duo&&!app.querySelector('.note26')){
  const [a,b]=[...duo.querySelectorAll('span')].map(x=>x.textContent.trim());
  const m=pair(weeks,a,b);
  if(m.n&&a!==b)app.querySelector('.box.tp')?.after(strip('Bodge on the rivalry',m.w===m.l?'Level on head-to-head wins over '+emph(m.n+' shared weeks')+'. I’ve seen more separation in a bag of flights.':emph(m.w>m.l?a:b)+' finished ahead in '+emph(Math.max(m.l,m.w)+' of '+m.n)+' shared weeks this season. '+emph(m.w>m.l?b:a)+' has requested a recount.','Walk-On'))
 }
 const profile=app.querySelector('.pp-nm');
 if(profile&&!app.querySelector('.note26')){const who=window.BDC.L.players.find(name=>encodeURIComponent(name)===location.hash.split('/')[1]);if(who){
   const f=bogey(weeks,who), played=weeks.filter(w=>w.r.some(r=>r.p===who));
   const podiums=played.filter(w=>w.r.some(r=>r.p===who&&r.f>0&&r.f<=3)).length;
   if(f)profile.after(strip('Bogey player',f));
   else if(played.length)profile.after(strip('Bodge checks the receipts',emph(who)+' made the podium in '+emph(podiums+' of '+played.length)+' appearances this season. '+(podiums?'I hope the shelf is reinforced.':'Plenty of room on the shelf.')));
  }}
}
document.addEventListener('DOMContentLoaded',()=>{
 window.addEventListener('hashchange',()=>requestAnimationFrame(decorate));
 let queued=false;
 new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;decorate()})}}).observe(document.querySelector('main'),{childList:true,subtree:true});decorate()
});
})();
