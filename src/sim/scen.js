const fs=require('fs');const D='/home/claude/sim/sheet/';
const csvP=t=>{const rows=[];let row=[],cell='',q=false;for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c=='"'){if(t[i+1]=='"'){cell+='"';i++}else q=false}else cell+=c}else if(c=='"')q=true;else if(c==','){row.push(cell);cell=''}else if(c=='\n'){row.push(cell);rows.push(row);row=[];cell=''}else if(c!='\r')cell+=c}if(cell||row.length){row.push(cell);rows.push(row)}return rows};
const toCsv=rows=>rows.map(r=>r.map(x=>/[",\n]/.test(x)?'"'+String(x).replace(/"/g,'""')+'"':x).join(',')).join('\n');
const map={191461754:'seasons',1399795872:'players',914967033:'weeks',428013248:'games',1085297294:'results',2114891820:'rules',661126630:'grid'};
let CUT=null, TWEAK=null;
global.fetch=async u=>{const g=(u.match(/gid=(\d+)/)||[])[1];const f=map[g];if(!f||u.includes('2PACX'))return{ok:false};
  let rows=csvP(fs.readFileSync(D+f+'.csv','utf8'));
  if(['weeks','games','results'].includes(f)) rows=[rows[0],...rows.slice(1).filter(r=>{const s=+r[0],w=+r[1];return s<CUT[0]||(s==CUT[0]&&w<=CUT[1])})];
  if(TWEAK) rows=TWEAK(f,rows);
  return{ok:true,text:async()=>toCsv(rows)}};
const src=fs.readFileSync('/home/claude/workclean/index.html','utf8');
eval(src.match(/const SHEET = .*/)[0]+'\nfunction parseCSV'+src.split('function parseCSV')[1].split('function waiting(d) {')[0]+'\nglobal.SHEET=SHEET;global.loadSheet=loadSheet;');
const SC=[['s2w1','Season 2 · week 1',[2,1]],['s2w8','Season 2 · week 8 (Tom joined week 6)',[2,8]],['s2final','Season 2 finished · Season 3 next up',[2,17],(f,rows)=>{ if(f==='seasons'){rows[0].push('Season review','Player verdicts');rows.slice(1).forEach(r=>{while(r.length<17)r.push('')});rows[2].push('Mike won it the way he wins everything: loudly, and three points clear of Jai and Eddie, who spent the last month taking points off each other like two men fighting over the last sausage roll.\n\nTom turned up in week 6 knowing nobody and left with two weekly wins and a reputation. Anj threw twice all season, which is still more than Alan.','Mike: Champion. Will be mentioning it until Season 4 at the earliest.\nJai: Second on the tiebreak, first in the bath.\nEddie: Defending champion, defended nothing.\nTom: The new lad. Annoyingly good. Already hated.\nAnj: Two appearances. Both memorable for the wrong reasons.');} return rows;}],
 ['s2tie','Season 2 finished level on points · play-off champion',[2,17],(f,rows)=>{ if(f==='results'){const h=rows[0];const last=rows.filter(r=>r[0]=='2'&&r[1]=='17');const tot={};rows.slice(1).filter(r=>r[0]=='2').forEach(r=>tot[r[2]]=(tot[r[2]]||0)+ +r[7]);const t=Object.entries(tot).sort((a,b)=>b[1]-a[1]);const second=t[1][0],gap=t[0][1]-t[1][1];const row=last.find(r=>r[2]===second);if(row){row[6]=String(+row[6]+gap);row[7]=String(+row[7]+gap);} }
   if(f==='seasons'){rows[2][15]='Mike';rows[2][16]='Level on points with Eddie, won the play-off.';} return rows;}],
 ['s3w3','Season 3 · week 3',[3,3]]];
(async()=>{const out={};for(const [k,label,cut,tw] of SC){CUT=cut;TWEAK=tw||null;const d=await loadSheet(SHEET);out[k]={label,d};
  console.log(k,'|',d.season,'w',d.nights.length,'| champ',d.champion,'| archive',d.archive.map(a=>a.season+':'+a.champion+' '+a.pts).join(', '),'| players',d.players.length);}
 fs.writeFileSync('/home/claude/sim/scenarios.json',JSON.stringify(out));})();
