/* One quiet print colour for the interface. Keep the original ink for cards. */
function clubTheme(season) {
  const root = document.documentElement;
  const inks = {gold:'#e9bf56', red:'#eb8076', blue:'#87b5df', green:'#91c4a0', purple:'#b6a0df', orange:'#efa568'};
  const hex = /^#[0-9a-f]{6}$/i.test(season.acc) ? season.acc : '';
  const [r,g,b] = (hex || '#808080').slice(1).match(/../g).map(n => parseInt(n,16));
  const max = Math.max(r,g,b), range = max - Math.min(r,g,b);
  const hue = range ? ((max === r ? (g-b)/range : max === g ? 2+(b-r)/range : 4+(r-g)/range)*60 + 360)%360 : 0;
  const no = Number(season.no || season.seasonNo) || 1;
  const ink = range < 20 ? ['gold','red','green','purple','orange','blue'][(no-1)%6] || 'gold'
    : hue < 16 || hue >= 330 ? 'red' : hue < 40 ? 'orange' : hue < 65 ? 'gold'
    : hue < 175 ? 'green' : hue < 250 ? 'blue' : 'purple';
  root.dataset.ink = ink;
  root.dataset.collection = String(no);
  root.style.setProperty('--season-tone', inks[ink]);
  root.style.setProperty('--collection-ink', hex || '#d9b64e');
}

function clubVerdict(pose, issue, copy) {
  const safe = ['26','Walk-On','Showboat'].find(p => p.toLowerCase() === String(pose).trim().toLowerCase()) || '26';
  const art = document.getElementById('pose-' + safe);
  return `<aside class="club-note" aria-label="Bodge’s verdict">
    <button type="button" class="club-pose bodge-print" aria-label="Play Bodge’s reaction">${art ? art.innerHTML : ''}</button>
    <div class="club-copy"><h2>Bodge’s verdict</h2><p>${esc(copy)}</p></div>
    <div class="club-stamp" aria-hidden="true"><img alt="" src="assets/club/BDC-Initials.svg"><b>${esc(issue)}</b></div>
  </aside>`;
}
function clubWeek() {
  const winners = last.r.filter(r => r.f === 1);
  const tight = standings.length > 1 && standings[0].pts - standings[1].pts <= 1;
  const copy = winners.length > 1 ? 'Shared honours. Someone’s going to have to explain the trophy rota.'
    : tight ? 'That table could change with a single point. Suddenly everyone’s free on Friday.'
    : last.tv ? `A top visit of ${last.tv}. I’ll stick with 26. It’s practically a signature.`
    : ['Friday’s over. You can all go back to pretending you don’t check the table.',
       'Another week of darts. Another week of blaming the flights.',
       'That’s the results in. The excuses are still coming through.'][last.n % 3];
  return clubVerdict(last.pose, 'Week ' + last.n, String(last.bodge || '').trim() || copy);
}
function clubFinal(F) {
  const [,,bronze,fourth] = F.table;
  const copy = bronze && fourth && bronze.pts - fourth.pts === 1
    ? `${bronze.name} took bronze by one point. ${fourth.name}’s asked for a recount.`
    : 'That’s the season wrapped. Everyone’s undefeated again until the first Friday back.';
  return clubVerdict('Showboat','Season ' + F.no,copy);
}
function clubWhy(F,ch,second) {
  if (!second || !ch.wins || ch.wins !== second.wins || ch.pts <= second.pts) return '';
  const rest = player => (F.nights || []).flatMap(n => n.r || []).filter(r => r.p === player.name && r.f !== 1)
    .reduce((sum,r) => sum + Number(r.tot),0);
  const a = rest(ch), b = rest(second);
  if (!(a > b)) return '';
  return `${ch.name} and ${second.name} both won ${ch.wins} ${ch.wins === 1 ? 'week' : 'weeks'}. On the weeks they didn’t win, ${ch.name} picked up ${a} points to ${second.name}’s ${b}.`;
}
function clubJump() {
  const app = document.getElementById('app');
  const dest = app.querySelector('.lt-t > .pg-t,.fn-sec > .pg-t');
  const kicker = app.querySelector('.fn-hero .fn-t .k,.cov .cov-k');
  if (!dest || !kicker || kicker.querySelector('.quick-table')) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'quick-table';
  button.textContent = 'Table ↓';
  button.setAttribute('aria-label','Jump to table');
  dest.tabIndex = -1;
  dest.classList.add('jump-dest');
  button.onclick = () => { dest.focus({preventScroll:true}); dest.scrollIntoView({block:'start'}); };
  kicker.append(button);
}
