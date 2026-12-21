const icons={
  belt:'Belt',timer:'Timer',music:'Music',blocks:'Class',flag:'Flag',
  trophy:'Trophy',bolt:'Lightning',flame:'Flame',target:'Target',users:'Partners'
}
const copy=value=>JSON.parse(JSON.stringify(value))
const date=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
const plural=(n,word)=>n+' '+word+(n===1?'':'s')
const sameName=(a,b)=>a.name.trim().toLowerCase()===b.name.trim().toLowerCase()
const symbol=entry=>Object.hasOwn(icons,entry.icon)?entry.icon:entry.tab==='builder'?'blocks':entry.blocks[0]?.mode==='song'?'music':'belt'

export function createLibrary({state,selected,modal,btn,tiny,icon,esc,note,fmt,close,toast,persist,load,render}){
  state.saved??=[]
  state.history??=[]
  let draft=null
  const favourites=()=>state.saved.filter(entry=>entry.favourite)
  const latest=()=>state.history[0]||null
  const matching=entry=>state.saved.findIndex(s=>s.tab===entry.tab&&sameName(s,entry))

  function summary(entry){
    const blocks=entry.blocks
    if(entry.tab==='builder'){
      const known=blocks.every(b=>b.mode==='time'&&b.rest>=0)
      const detail=known?fmt(blocks.reduce((t,b)=>t+b.count*b.work+(b.count-1)*b.rest,0)):
        blocks.map(b=>b.name).join(' · ')
      return plural(blocks.length,'block')+' · '+detail
    }
    const b=blocks[0]
    const rounds=b.mode==='fit'?(b.by==='end'?'Until '+b.end:fmt(b.target)+' total'):
      b.count+' × '+(b.mode==='song'?'1 song':fmt(b.work))
    return rounds+(b.count===1&&b.mode!=='fit'?'':' · '+(b.rest<0?'Song rest':b.rest?fmt(b.rest)+' rest':'No rest'))
  }

  function label(entry,lines){
    return icon(symbol(entry))+'<span class="grow ellipsis">'+esc(entry.name)+
      lines.map(line=>'<small>'+esc(line)+'</small>').join('')+'</span>'
  }

  function presetRow(entry){
    const i=state.saved.indexOf(entry)
    const action=entry.favourite?'Remove '+entry.name+' from favourites':'Add '+entry.name+' to favourites'
    return '<div class="grouper saved-row">'+btn('load-preset',label(entry,[summary(entry)]),'choice',i)+
      '<button class="icon favourite" data-act="favourite" data-value="'+i+'" aria-pressed="'+!!entry.favourite+
      '" aria-label="'+esc(action)+'" title="'+esc(action)+'">'+icon('star')+'</button>'+
      tiny('edit-preset','edit','Edit '+entry.name,i)+tiny('delete-preset','bin','Delete '+entry.name,i)+'</div>'
  }

  function historyRow(entry,i){
    const {work,rest,completed}=entry.stats
    const details=[date.format(entry.origin)+' · '+(entry.finished?'Finished':'Stopped early'),
      plural(completed,'round')+' · '+fmt(work)+' work · '+fmt(rest)+' rest']
    return '<div class="grouper saved-row saved-history">'+btn('review-session',label(entry,details),'choice',i)+
      btn('repeat-session','Repeat','default',i)+'</div>'
  }

  function html(){
    const section=(title,body)=>'<section class="saved-section"><h3>'+title+'</h3>'+body+'</section>'
    const pinned=favourites(),others=state.saved.filter(entry=>!entry.favourite)
    return '<div class="saved-library">'+
      (pinned.length?section('Favourites',pinned.map(presetRow).join('')):'')+
      (others.length||!pinned.length?section('My presets',others.map(presetRow).join('')||
        note('Save a timer or class to use it again on this device.')):'')+
      section('Recent sessions',state.history.map(historyRow).join('')||note('Your sessions will appear here after you train.'))+
      '</div>'
  }

  // Do not let later edits to a loaded timer change a past session.
  function record(entry,run,stats,finished){
    const origin=run?.origin
    if(!entry?.blocks?.length||!Number.isFinite(origin))return
    const before=state.history
    if(!finished&&before.some(item=>item.origin===origin&&item.finished))return
    const row={...copy(entry),origin,stats:copy(stats),finished:!!finished}
    state.history=[row,...before.filter(item=>item.origin!==origin)].sort((a,b)=>b.origin-a.origin).slice(0,30)
    if(persist()===false){
      state.history=before
      toast('Could not save this session. Check storage on this device.')
    }
  }

  function saveDialog(){
    const {entry,editing}=draft
    const build=entry.tab==='builder'
    const choices=Object.entries(icons).map(([key,title])=>
      '<button type="button" class="icon" data-act="preset-icon" data-value="'+key+'" aria-pressed="'+
      (entry.icon===key)+'" aria-label="'+title+'" title="'+title+'">'+icon(key)+'</button>').join('')
    modal('save',editing?'Edit preset':build?'Save class':'Save preset',
      '<label class="field">Name<input id="preset-name" maxlength="40" autocomplete="off" value="'+esc(entry.name)+
      '" placeholder="'+(build?'Class setup':'Timer setup')+'"></label>'+
      '<div class="section" id="preset-icon-label">Icon</div><div class="saved-icons" role="group" aria-labelledby="preset-icon-label">'+choices+'</div>'+
      '<label class="row">Favourite<input id="preset-favourite" type="checkbox" role="switch" '+(entry.favourite?'checked':'')+'></label>',
      btn('save-now',editing?'Save changes':'Save','primary'))
    document.querySelector('#preset-name').select()
  }

  function openSave(index){
    const editing=index!==undefined
    const source=editing?state.saved[index]:selected()
    if(!source)return
    const entry=copy(source)
    if(!editing){entry.tab=state.tab;entry.seed=state.seed}
    const existing=state.saved[matching(entry)]
    if(!editing&&!entry.icon&&!existing&&['Timer setup','Class setup'].includes(entry.name))entry.name=''
    entry.icon=symbol(entry.icon?entry:existing||entry)
    entry.favourite=!!(existing?.favourite??entry.favourite)
    draft={entry,editing,index}
    saveDialog()
  }

  function chooseIcon(value){
    if(!draft||!Object.hasOwn(icons,value))return
    draft.entry.icon=value
    for(const button of document.querySelectorAll('.saved-icons button')){
      button.setAttribute('aria-pressed',button.dataset.value===value)
    }
  }

  // Restore the last saved state if a quota or storage restriction blocks the write.
  function commit(saved,tab,current){
    const old=state.saved,previous=state[tab]
    state.saved=saved
    if(current)state[tab]=current
    if(persist()!==false)return true
    state.saved=old
    if(current)state[tab]=previous
    toast('Changes were not saved. Check storage on this device.')
    return false
  }

  function writePreset(){
    const {entry,index,editing}=draft
    const saved=state.saved.slice()
    const old=saved[index],current=state[entry.tab]
    if(old)saved[index]=entry
    else saved.push(entry)
    const sync=!editing||(current&&old&&sameName(current,old))
    const updated=sync?{...current,name:entry.name,icon:entry.icon,favourite:entry.favourite}:null
    if(!commit(saved,entry.tab,updated))return
    draft=null
    close()
    render()
    toast(entry.name+' saved on this device.')
  }

  function saveNow(){
    if(!draft)return
    const {entry,editing}=draft
    entry.name=document.querySelector('#preset-name').value.trim()
    if(!entry.name)return toast('Enter a name for this preset.')
    entry.favourite=document.querySelector('#preset-favourite').checked
    const match=matching(entry)
    if(editing&&match>=0&&match!==draft.index)return toast('That name is in use. Choose another name.')
    if(!editing&&match>=0){
      draft.index=match
      return modal('replace-preset','Replace preset?',note('Replace the saved settings for '+entry.name+'?'),
        btn('replace-preset','Replace','primary')+btn('back-preset','Go back','default'))
    }
    if(!editing)draft.index=undefined
    writePreset()
  }

  function favourite(index){
    const entry=state.saved[index]
    if(!entry)return
    const saved=state.saved.slice()
    saved[index]={...entry,favourite:!entry.favourite}
    if(commit(saved))render()
  }

  function remove(index){
    const entry=state.saved[index]
    if(!entry)return
    modal('delete-preset','Delete preset?',note('Remove '+entry.name+' from this device? Your session history will stay.'),
      btn('confirm-delete','Delete','danger',index)+btn('close','Cancel','default'))
  }

  function confirmDelete(index){
    if(!state.saved[index])return
    const saved=state.saved.slice()
    saved.splice(index,1)
    if(!commit(saved))return
    close()
    render()
  }

  const actions={
    save:()=>openSave(),
    'save-now':saveNow,
    'edit-preset':v=>openSave(+v),
    'preset-icon':chooseIcon,
    'replace-preset':writePreset,
    'back-preset':saveDialog,
    favourite:v=>favourite(+v),
    'delete-preset':v=>remove(+v),
    'confirm-delete':v=>confirmDelete(+v),
    'load-preset':v=>load(copy(state.saved[+v])),
    'review-session':v=>load(copy(state.history[+v])),
    'repeat-session':v=>load(copy(state.history[+v]),true)
  }
  return {html,actions,record,latest,favourites}
}
