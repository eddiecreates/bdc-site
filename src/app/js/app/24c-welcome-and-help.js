/* ---------- first visit and How it works (P1, 16 Dec 2026) ----------
   A first-time visitor who isn't signed in gets one short card under the cover (not a pop-up): what the club is, when it
   plays, where things are, and why to sign in. Get started opens How it works; Skip hides it for good on this device.
   Club › Rules › "Show the welcome again" brings it back. How it works is a list of short topics on the Rules page. */
const WELCOME_K = 'bdc_welcome_seen';
const welcomeSeen = () => {
  try {
    return !!localStorage.getItem(WELCOME_K);
  } catch (_) {
    return true;
  }
};
function welcomeCard() {
  return `<section class="wel" aria-label="Welcome"><div><b>Welcome to Bad Darts Club</b><p>A darts league that plays every Friday at 1pm. Points come from where you finish each week; the table, cards and trophies here update from the results.</p><p class="wel-m">Home has this week. <b>Results</b> has every week, <b>The Deck</b> everyone's cards, <b>Club</b> trophies, rules and history. Signing in shows where you stand and lets you style your card.</p></div><div class="wel-a"><a class="btn" href="#rules" data-wel="go">Get started</a><button type="button" class="btn wel-x" data-wel="skip">Skip</button></div></section>`;
}
BDC_HOOK.on(() => {
  const app = document.getElementById('app');
  if (!app || welcomeSeen() || meName() || app.querySelector('.wel')) return;
  if (!/^#?(home)?$/.test(location.hash)) return;
  const at = app.querySelector('.me-ban');
  if (!at) return;
  at.insertAdjacentHTML('beforebegin', welcomeCard());
  at.remove();
});
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-wel]');
  if (!t) return;
  try {
    if (t.dataset.wel === 'again') localStorage.removeItem(WELCOME_K);
    else localStorage.setItem(WELCOME_K, '1');
  } catch (_) {}
  if (t.dataset.wel === 'skip') {
    const w = t.closest('.wel');
    if (w) w.remove();
  }
  if (t.dataset.wel === 'go') setTimeout(() => {
    const h = document.getElementById('how');
    if (h) h.scrollIntoView({ block: 'start' });
  }, 400);
  if (t.dataset.wel === 'again') location.hash = 'home';
});
/* How it works: short topics, opened one at a time, at the top of Rules */
function howItWorks() {
  const T = [
    ['A Friday', 'A warm-up side game, then 301 or 501, double out. Where you finish depends on how many games you win. Ties for a place are settled on the night.'],
    ['Points', `1st ${(L.points || [])[0] ?? 5}, 2nd ${(L.points || [])[1] ?? 3}, 3rd ${(L.points || [])[2] ?? 2}, everyone else who throws a dart ${(L.points || [])[3] ?? 1}. Plus a point for the week's top score and, rarely, one for flair.`],
    ['The table', 'Pos = place, P = weeks played, W = weeks won, Form = your last five finishes (W is a win), Pts = points. The gap column is how far behind 1st you are.'],
    ['Level on points', 'Most weeks won, then fewer weeks played, then the higher club rating. Level at the very top at the end means a title play-off.'],
    ['Club rating', 'The number on every card, like a chess rating: who is playing best right now, from who you finish above and below each week. It never resets, and it earns titles from Pub Thrower to World Class. Club › Ratings has the list.'],
    ['Cards and stickers', 'Everyone who has played has a card in The Deck. Tap to open it, tap "Tap to flip" for the back. Stickers mark moments from a week; they score nothing.'],
    ['Trophies', 'Won for things you do (a first win, a streak, a 180…). Some unlock new card styles. Club › Trophies shows who has what.'],
    ['Signing in', 'Pick your name and type your 4-digit PIN once; this device keeps a sign-in pass, never the PIN. Forgotten it? Ask Eddie. Results stay open to everyone.'],
    ['Past seasons', 'Club › Hall of fame has every finished season, its champion and the final table. Your page keeps your history.']
  ];
  return `<section id="how" class="how"><h2>How it works</h2>${T.map(([h, t]) => `<details><summary>${esc(h)}</summary><p>${esc(t)}</p></details>`).join('')}${meName() ? "" : `<p class="how-x"><button type="button" class="lnk" data-wel="again">Show the welcome again</button></p>`}</section>`;
}
