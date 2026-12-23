// One roll per visit, shared by the home page, table and player pages.
// Persist only the local day's last automatic appearance, pose and line cursor.
function createBodgeVisits() {
  const calendar = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London' });
  const rolls = new Map(), memory = new Map(), shown = new WeakSet();
  let storageOK = true;
  const key = name => 'bdc.bodge.v1:' + (name ? 'player:' + name : 'guest');
  function read(name) {
    if (storageOK) {
      try {
        const r = JSON.parse(localStorage.getItem(key(name)) || '{}');
        if (r && typeof r === 'object') memory.set(name, r);
      } catch (_) {}
    }
    return memory.get(name) || {};
  }
  function pick(name) {
    const last = read(name).pose;
    const pose = Number.isInteger(last) && last >= 0 && last < 6
      ? (last + 1 + Math.floor(Math.random() * 5)) % 6
      : Math.floor(Math.random() * 6);
    return { pose, rare: Math.random() < .02 };
  }
  function plan(name, edition, canSpeak) {
    const day = calendar.format(Date.now()), state = read(name);
    if (state.day === day) return null;
    let roll = rolls.get(name);
    if (!roll || roll.day !== day) {
      roll = { day, appear: Math.random() < .25, talk: Math.random() < 1 / 3, ...pick(name) };
      rolls.set(name, roll);
    }
    const eligible = !!(name && edition && canSpeak);
    const first = eligible && state.edition !== edition;
    if (!first && !roll.appear) return null;
    return { first, speak: first || (eligible && roll.talk), pose: roll.pose, rare: roll.rare };
  }
  const manual = name => ({ ...pick(name), speak: !!name });
  function cursor(state, edition, count) {
    return state.edition === edition && Number.isSafeInteger(state.next) && state.next >= 0 && count > 0
      ? state.next % count : 0;
  }
  function mark(name, edition, decision, spoken, count) {
    if (!decision || shown.has(decision)) return false;
    const state = read(name), auto = 'first' in decision, day = calendar.format(Date.now());
    if (auto && state.day === day) return false;
    shown.add(decision);
    const next = { pose: decision.pose, day: auto ? day : state.day, edition: state.edition, next: state.next };
    if (name && edition && decision.speak && spoken && count > 0) {
      next.edition = edition;
      next.next = (cursor(state, edition, count) + 1) % count;
    }
    memory.set(name, next);
    try { localStorage.setItem(key(name), JSON.stringify(next)); }
    catch (_) { storageOK = false; }
    return true;
  }
  return { plan, manual, mark, index: (name, edition, count) => cursor(read(name), edition, count) };
}

// Inside app(L). The actor module only loads when there's a reaction to play.
// Personal lines always belong to the session, never to the profile on screen.
const bodgeReactions = (() => {
 const visits = createBodgeVisits();
 let detach = () => {}, cache = null, generation = 0, pending = null;
 function reset() {
   generation++;
   detach();
   detach = () => {};
   if (cache && mePass()?.pass !== cache.pass) cache = null;
 }
 window.addEventListener('storage', e => {
   if (e.key !== 'bdc_pass' && e.key !== null) return;
   reset(); cache = null;
   mount(document.querySelector('#app .plp') ? 'player' : 'home');
 });
 window.addEventListener('pagehide', () => { reset(); cache = null });
 window.addEventListener('pageshow', e => { if (e.persisted) render() });
 function context(){
   const session = mePass(), name = session?.player || '';
   // During the countdown, keep the latest real edition until the first new result.
   const data = N ? L : lastSeasonF(), night = data?.nights?.at(-1);
   const season = Number(data?.seasonNo || data?.no), week = Number(night?.n);
   const rows = night?.r?.filter(r => r.p === name) || [];
   const eligible = !!(session && season>0 && week>0 && rows.length===1);
   return {name,session,season,week,eligible,id:eligible ? season+'-'+week : '',total:Number(rows[0]?.tot)};
 }
 function linesFor(ctx) {
   if (pending && pending.pass===ctx.session?.pass && pending.name===ctx.name && pending.id===ctx.id) return pending.promise;
   const promise=readLines(ctx);
   pending={name:ctx.name,pass:ctx.session?.pass,id:ctx.id,promise};
   promise.finally(()=>{if(pending?.promise===promise)pending=null});
   return promise
 }
 async function readLines(ctx) {
   if (!ctx.eligible) return [];
   const {session,season,week,name,total,id} = ctx;
   if (cache?.pass===session.pass && cache.id===id && cache.name===name && cache.until>Date.now()) return cache.list;
   const ctl=new AbortController(), timer=setTimeout(()=>ctl.abort(),16500);
   try {
     const resp=await fetch('https://club-bodge.ed-j.chatgpt.site/api/lines',{
       method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},cache:'no-store',
       credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:ctl.signal,
       body:JSON.stringify({season,week,pass:session.pass})
     });
     if(!resp.ok || session.pass!==mePass()?.pass)return [];
     const entry=await resp.json();
     if(!entry || entry.name!==name || entry.week!==week || entry.season!==season ||
        entry.points!==total || !Array.isArray(entry.lines) || entry.lines.length<5 || entry.lines.length>6 ||
        entry.lines.some(s => typeof s!=='string'||!s.trim()||s.length>56||s.includes('|')||s.trim().split(/\s+/).length>10))return [];
     if(session.pass!==mePass()?.pass)return [];
     cache={pass:session.pass,id,name,list:entry.lines,until:Math.min(Date.now()+300000,session.exp)};
     return entry.lines;
   } catch (_) {return []}
   finally {clearTimeout(timer)}
 }
 function mount(key) {
   reset();
   if (key!=='home' && key!=='player') return;
   const root=document.getElementById('app');
   const ctx=context(), {name,id,eligible}=ctx, token=generation;
   const auto=visits.plan(name,id,eligible);
   const spots=[];
   function spot(trigger,anchor,kind){
     if (!trigger || !anchor) return;
     trigger.title='Tap for a reaction from Bodge';
     trigger.setAttribute('aria-label','Play Bodge’s reaction');
     spots.push({trigger,anchor,kind});
   }
   function badge(title,anchor,kind){
     if(!title || !anchor || title.querySelector('.ask26'))return;
     const b=document.createElement('button');
     b.type='button'; b.className='ask26';
     b.innerHTML='<img src="assets/club/Bodge-Head.svg" alt="">';
     title.append(b);
     spot(b,anchor,kind)
   }
   const verdict=root.querySelector('.club-note');
   if(key==='home'){
     spot(verdict?.querySelector('button.club-pose'),verdict,'verdict');
     const table=root.querySelector('.lt-t,.fn-tb')?.closest('.lt-t,.fn-sec');
     badge(table?.querySelector('h2'),table?.querySelector('.kick')||table?.querySelector('h2'),'table');
   }else{
     const col=root.querySelector('.plp-r'),head=col?.querySelector('.pb-h,.cp-n');
     badge(head?.querySelector('b')||head,head?.closest('.pb-h')||head?.parentElement,'profile')
   }
   if(!spots.length)return;
   let stopMotion,slot,origin,timer,expiry,observer,job=0,playing=false,rollUsed=false,retryAfter=0;
   const same=()=>token===generation && mePass()?.pass===ctx.session?.pass && mePass()?.player===ctx.session?.player;
   function close(){
     job++;
     clearTimeout(timer); clearTimeout(expiry);
     stopMotion?.();stopMotion=null;
     verdict?.classList.remove('play26');
     if(slot?.contains(document.activeElement))origin?.focus({preventScroll:true});
     slot?.remove();slot=null;
     for(const s of spots) s.trigger.removeAttribute('aria-busy');
     playing=false
   }
   function available(s){
     const r=s.trigger.getBoundingClientRect();
     return s.trigger.isConnected && r.width>0 && r.top>Math.min(105,innerHeight*.2) &&
       r.bottom<innerHeight-Math.min(180,innerHeight*.37) && !document.hidden &&
       !document.querySelector('dialog[open],.pin-ov,.pull,.me-menu,.pack-ov,[aria-modal="true"]:not([hidden])')
   }
   async function show(s,user){
     if(!same() || !s.trigger.isConnected) return;
     const d=user ? visits.manual(name) : auto;
     if(!d || (!user && (playing||rollUsed||!available(s))))return;
     close(); playing=true;
     const ticket=job;
     s.trigger.setAttribute('aria-busy','true');
     const [art,list]=await Promise.all([
       import('./assets/club/Bodge-Reactions.js?v=1').catch(()=>null),
       d.speak && eligible ? linesFor(ctx) : []
     ]);
     if(ticket!==job)return;
     if(!same()||!art||!s.trigger.isConnected||(!user&&!available(s))){close();return}
     const line=list[visits.index(name,id,list.length)]||null;
     // If the new report is still arriving, don't spend the first personal welcome.
     if(d.first && !line){retryAfter=Date.now()+60000;close();return}
     if(!visits.mark(name,id,d,!!line,list.length)){close();return}
     rollUsed=true; observer?.disconnect(); origin=s.trigger;
     origin.removeAttribute('aria-busy');
     slot=document.createElement('div');
     slot.className='reaction26';
     slot.innerHTML='<button type="button" class="act26" aria-label="Another reaction from Bodge"><canvas></canvas><canvas></canvas></button><button type="button" class="end26" aria-label="Dismiss Bodge">×</button><span class="sr-o" role="status"></span>';
     if(s.kind==='verdict'){
       verdict.classList.add('play26');
       origin.after(slot)
     }else s.anchor.after(slot);
     const stage=slot.firstElementChild;
     stage.onclick=()=>show(s,true);
     slot.querySelector('.end26').onclick=close;
     slot.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
     if(line){
       slot.lastElementChild.textContent=line;
       expiry=setTimeout(close,Math.min(18000,Math.max(0,ctx.session.exp-Date.now())));
     }
     if(user && (slot.getBoundingClientRect().bottom>innerHeight-76 || slot.getBoundingClientRect().top<66))slot.scrollIntoView({block:'nearest',behavior:'instant'});
     try {stopMotion=art.bodgeAnimation(stage,d.pose,line,close,d.rare)}catch(_){close()}
   }
   const visibility=()=>{
     if(!same()){close();cache=null;return}
     if(!document.hidden&&auto&&!playing&&!rollUsed&&Date.now()>=retryAfter){
       const s=spots.find(available);if(s)show(s,false)
     }
   };
   function settle(){clearTimeout(timer);timer=setTimeout(visibility,260)}
   for(const s of spots) s.trigger.onclick=()=>show(s,true);
   if(auto && 'IntersectionObserver' in window){
     // One shared roll. Trigger where he's actually in view, including a jump to the table.
     observer=new IntersectionObserver(()=>{
       clearTimeout(timer);
       timer=setTimeout(visibility,420)
     },{rootMargin:'-70px 0px -104px 0px',threshold:[0,.5,1]});
     spots.forEach(s=>observer.observe(s.trigger));
     document.addEventListener('visibilitychange',visibility);
     window.addEventListener('scroll',settle,{passive:true});
     window.addEventListener('resize',visibility);
   }
   detach=()=>{
     observer?.disconnect();close();
     document.removeEventListener('visibilitychange',visibility);
     window.removeEventListener('scroll',settle);
     window.removeEventListener('resize',visibility);
     for(const s of spots){s.trigger.onclick=null;if(s.trigger.matches('.ask26'))s.trigger.remove()}
   }
 }
 return {mount,reset}
})();
