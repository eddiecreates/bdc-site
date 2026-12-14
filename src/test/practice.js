// Only included in the owner's local test file. No authentication or network access.
const mode = new URLSearchParams(location.search).get('season') || 'cover';
const modes = {cover:'Weekly cover',final:'Final table',count:'Countdown',red:'Season 2',won:'Winner view'};
const profile = mode==='won'?'Barry':null;
const cut = mode==='cover'||mode==='won'?31:32;
window.BDC_TEST_NOW = {cover:'2026-12-14',won:'2026-12-14',final:'2026-12-20',count:'2027-01-04',red:'2027-03-01'}[mode];
const roster = ['Eddie','Mike','Willy','Darren','Barry','Jai','Ed','Dunky','Anj','Alan'];
const keys = ['eddie','mike','will','darren','barry','jai','ed','dunky','anj','alan'];
const aliases = ['Mr 26','The Bull Boy','The Bum Poo Gas','The Dazzler','Don Bazzio','The Bathtub','The Hammer','The Doo','The Spange','The Rare Occasion'];
const testRows = {
 seasons:[['Season','Name','Year','Colour','First Friday','Finale date','Total weeks','Logo file','Side games','Points 1st','Points 2nd','Points 3rd','Points others','Bonus top score','Bonus flair','Champion line','Season review','Player verdicts'],
 [1,'GGPWDC',2026,'#D9B64E','Fri 15 May 2026','Fri 18 Dec 2026',32,'ggpwdc-logo.webp','Killer, Halve it',5,3,2,1,1,1,'A triumph for the office, a disaster for productivity.','It began with a borrowed set of darts. It ended with a trophy and an HR enquiry.','Barry: Somehow more dangerous after lunch.\nEddie: Wore out the carpet.']],
 players:[['Player','Nickname','Image key','Status','Darts','Dart weight','Favourite double','Background'],...roster.map((p,i)=>[p,aliases[i],keys[i],'Active','The stationery cupboard special',23,'D16',i===4?'bg:prizm':''])],
 weeks:[['Season','Week','Date','Main game','Side game','Headline','Report','Best moment','Top score','Top score by','Highest average','Highest average by','Flair player','Flair reason']],
 games:[['Season','Week','Type','Game','Winner','2nd','3rd']],
 results:[['Season','Week','Player','Finish','Place pts','Top score pt','Flair pt','Total pts','Game wins','Tiebreaks won','Best visit','180s','100+ visits','Checkout','Average','Bullseye finish','26s','Verdict']],
 rules:[['Section','Text'],['Scoring','Win the most games to win the week. A play-off settles a tie on the podium. Places score 5, 3, 2 and 1.'],['Bonuses','One extra point for the highest visit. Another for flair, if the room agrees.']],
 matches:[['Stage','Group','Player 1','Player 2','Legs 1','Legs 2']]
};
testRows.seasons.push([2,'Throlex',2027,'#FF3344','Fri 8 Jan 2027','Fri 30 Apr 2027',17,'throlex-logo.webp','Killer, Halve it',5,3,2,1,1,1]);
for(const season of [1,2]){
 const end=season===1?cut:mode==='red'?8:0;
 for(let w=1;w<=end;w++){
  const date=new Date(Date.UTC(season===1?2026:2027,season===1?4:0,(season===1?15:8)+7*(w-1)));
  const leader=w===31?4:w%3===0?0:(w*3)%10;
  const order=Array.from({length:7},(_,i)=>roster[(leader+i*3)%10]);
  const [winner,second,third]=order;
  const best=w%4===0?180:140,flair=w%5===0;
  testRows.weeks.push([season,w,date.toISOString().slice(0,10),501,'Killer','',
   winner+' took the opener on double sixteen. '+second+' called it luck, which was brave for someone who’d just checked out on the skirting board.\n\nKiller lasted longer than the lunch break. '+third+' asked for a recount. Nobody volunteered.',
   third+' celebrating a practice dart.',best,winner,55,winner,flair?second:'',flair?'An outrageous bull finish.':'']);
  for (const [type,game,p] of [['Main',501,winner],['Side','Killer',second],['Main',301,winner],['Tiebreak','Bull-off',third]]) testRows.games.push([season,w,type,game,p]);
  order.forEach((p,i)=>{
    const place=[5,3,2][i]||1,top=+(i===0),extra=+(flair&&i===1);
    testRows.results.push([season,w,p,Math.min(4,i+1),place,top,extra,place+top+extra,[2,1][i]||0,+(i===2),i?120-i*5:best,+(best===180&&!i),2,extra?50:32,55-i*3,extra?'Yes':'',i===3?3:0,
    ['One meeting worth attending.','Second. Asked to see the minutes.','The bull-off paid the rent.','A full English on company time.','A point for turning up. Generous.','Best throw was the towel.','Saved the good darts for Monday.'][i]]);
  });
 }
}
const csv=rows=>rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\n');
const nativeFetch=window.fetch.bind(window);
window.fetch=async (input,options={})=>{
 const url=String(input);
 if (/^(blob:|data:)/.test(url))return nativeFetch(input,options);
 if (url.endsWith('players.json'))return Response.json({players:keys});
 if (options.method==='POST'){
   const request=JSON.parse(options.body);
   if(request.login)return Response.json({ok:true,player:request.login.player,pass:'practice',exp:Date.now()+3600000});
   return Response.json({ok:true});
 }
 const gid=new URL(url,location.href).searchParams.get('gid');
 const tab=Object.keys(SHEET.tabs).find(k=>String(SHEET.tabs[k])===gid);
 if(!tab)throw Error('Private test · external request blocked');
 return new Response(csv(testRows[tab]));
};
if(profile)window.BDC_TEST_ME=profile;
const picker=document.createElement('div');
picker.className='test-picker';
picker.innerHTML='<span>PRIVATE TEST · DUMMY RESULTS</span><select aria-label="Test scenario">'+Object.entries(modes).map(([id,label])=>'<option value="'+id+'" '+(mode===id?'selected':'')+'>'+label+'</option>').join('')+'</select>';
picker.querySelector('select').onchange=e=>{location.search='?season='+e.target.value};
document.body.prepend(picker);
