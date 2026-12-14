// Keep the game under the same origin. No PIN, login pass or player name in the URL.
(function blitzClub(){
  if(document.getElementById('blitzLaunch'))return;
  const btn=document.createElement('button');
  btn.id='blitzLaunch';
  btn.title='Play Bad Darts Blitz';
  btn.setAttribute('aria-label',btn.title);
  btn.innerHTML='<span></span>';
  document.body.append(btn);
  let rows=null,frame=null;
  async function call(blitz,pass){
    const response=await fetch(ME_URL,{method:'POST',body:JSON.stringify({blitz,pass}),signal:AbortSignal.timeout(35000)});
    const result=await response.json();
    if(result.signedOut||result.changed)throw Error('session');
    if(!result.ok||result.blitz!==1||!result.boards)throw Error('offline');
    rows=result.boards.all;
    return result;
  }
  const api={
    player:()=>mePass()?.player||'',
    list:()=>call({action:'list'}),
    save:(expected,run)=>{
      const session=mePass();
      if(!session||session.player!==expected)throw Error('session');
      return call({action:'save',expected,run},session.pass);
    },
    photo:p=>window.BDC.photo(p),
    canOpen:p=>Object.prototype.hasOwnProperty.call(window.BDC.st(),p),
    show(p){if(api.canOpen(p)){api.close();window.BDC.openCard(p)}},
    close(){if(frame){frame.remove();frame=null;btn.focus()}},
    signIn(){
      if(!frame)return;
      frame.hidden=true;
      meSignIn();
      const observer=new MutationObserver(()=>{
        if(document.getElementById('me-ov'))return;
        observer.disconnect();
        if(frame){frame.hidden=false;frame.focus();frame.contentWindow.blitzRefresh?.()}
      });
      observer.observe(document.body,{childList:true});
    },
    async card(node,p){
      if(!rows)try{await api.list()}catch{return}
      const row=rows.find(r=>r.player===p);
      if(!node?.isConnected)return;
      node.textContent=row?'Blitz best  ·  '+row.score.toLocaleString('en-GB')+' pts':'Play Bad Darts Blitz';
      node.hidden=false;
      node.onclick=()=>{closeCard();btn.click()};
    }
  };
  window.blitzClub=api;
  if(location.hash==="#blitz")setTimeout(()=>btn.click(),0);
  btn.onclick=()=>{
    if(frame)return;
    frame=document.createElement('iframe');
    frame.id='blitzFrame';
    frame.title='Bad Darts Blitz';
    frame.src='assets/blitz/index.html';
    frame.setAttribute('aria-modal','true');
    document.body.append(frame);
    frame.focus();
  };
})();
