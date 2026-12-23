/* ---------- Club tab (owner, 7 Dec 2026): Rules, Trophy room and Hall of fame live together ----------
   The header and phone tab bar say Club (still #rules). Results is just this season now.
   Trophy room: one row per trophy, rarest first, with the faces of everyone who has it (tap a row for names and dates).
   Player pages: a Trophies panel with what they've won and what's nearly there (including card styles it unlocks). */
function clubSeg(on) {
  const b = (k, t) => `<button data-rv="${k}" role="tab" aria-selected="${on === k}" class="${on === k ? 'on' : ''}">${t}</button>`;
  return `<div class="rv-w"><div class="seg2 rv-seg" role="tablist" aria-label="Club">${b('trophy', 'Trophies')}${b('hof', 'Hall of fame')}${BDC_ARCHIVED.power ? '' : b('power', 'Ratings')}${b('rules', 'Rules')}${BDC_FLAGS.on('iq') ? b('iq', 'Bad Darts IQ') : ''}<button data-rv="world" role="tab" aria-selected="${on === 'world'}" class="rv-wc${on === 'world' ? ' on' : ''}">Worlds 2027</button></div></div>`;
}
function rvSeg(key) {
  return key === 'nights' ? '' : clubSeg(S.av === 'trophy' || (S.av === 'power' && !BDC_ARCHIVED.power) ? S.av : 'hof');
}
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest && e.target.closest('[data-rv="rules"], [data-rv="world"], [data-rv="iq"]');
    if (!b) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    location.hash = b.dataset.rv;
    scrollTo(0, 0);
  },
  true
);

/* how close a player is to a trophy: [have, need] or null */
function trProg(p, x) {
  const n = s => {
    const m = /(-?\d+(?:\.\d+)?)/.exec(s || '');
    return m ? +m[1] : 0;
  };
  const T = { double: 2, hat: 3, iron5: 5, iron10: 10, iron15: 15, ton: 100, ton40: 140, max: 180, fifty: 50, bigco: 100 };
  const of = /(\d+) of (\d+)/.exec(x.prog || '');
  if (of) return [+of[1], +of[2]];
  if (T[x.id]) return [n(x.prog), T[x.id]];
  if (x.id === 'ten') {
    let t = 0;
    Object.values(Object.assign({}, HISTORY || {}, L.history || {})).forEach(h =>
      (h.nights || []).forEach(nn =>
        (nn.r || []).forEach(r => {
          if (r.p === p) t += r.tot || 0;
        })
      )
    );
    return [t, 10];
  }
  if (x.id === 'reg3') {
    const w = L.nights.slice(0, N).filter(nn => nn.r.some(r => r.p === p)).length;
    return [w, 3];
  }
  return null;
}
const trStyle = id => {
  const k = Object.keys(typeof CZ_TROPHY !== 'undefined' ? CZ_TROPHY : {}).find(s => CZ_TROPHY[s] === id);
  if (!k) return '';
  const d = (CZ_DEF.bg || []).find(b => b[0] === k);
  return d ? d[1] : '';
};
const trFace = p =>
  `<a class="tr-f" href="${playerHref(p)}" title="${esc(p)}">${IMAGES[p] ? `<img src="${IMAGES[p].sm}" alt="${esc(p)}" loading="lazy" decoding="async">` : `<span>${esc(p[0])}</span>`}</a>`;

/* the words inside a trophy's progress bar (owner, 10 Dec) */
const TR_NOUN = {
  double: 'weeks won in a row',
  hat: 'weeks won in a row',
  podium: 'podiums',
  main: 'main games won',
  side: 'side games won',
  ice: 'tiebreaks won',
  topsc: 'weekly top scores',
  tonclub: '100+ visits in one week',
  fulleng: '26s in one week',
  iron5: 'weeks in a row',
  iron10: 'weeks in a row',
  iron15: 'weeks in a row',
  reg3: 'weeks this season',
  ten: 'career points',
  jack: 'side games won'
};
const TR_BEST = { ton: 'Best visit', ton40: 'Best visit', max: 'Best visit', fifty: 'Best average', bigco: 'Best checkout' };
const trBar = (id, pr) => {
  const pc = pr[0] > 0 ? Math.max(6, Math.min(100, Math.round((pr[0] / pr[1]) * 100))) : 0,
    t = TR_BEST[id] ? `${TR_BEST[id]} ${pr[0]}, needs ${pr[1]}` : `${pr[0]} of ${pr[1]} ${TR_NOUN[id] || ''}`.trim();
  return `<span class="tr-pb" style="--p:${pc}%" role="img" aria-label="Your progress: ${esc(t)}"><i></i><em>${esc(t)}</em></span>`;
};

/* trophies that need visit/checkout/average stats, which GGPWDC (Season 1) didn't record */
// trophies that need the full board stats (Season 2 on). Ton up, Ton-forty and Maximum count in Season 1 too, from the recorded top scores (owner, 13 Dec 2026)
const TR_STATS = ['tonclub', 'bullseye', 'bigco', 'fifty', 'fulleng'];
function trophyRoom() {
  const M = lifetimeMedals(),
    ps = Object.keys(M).filter(p => !PWR_AKA[p]);
  if (!ps.length) return '';
  const rows = ACH.map((a, k) => {
    const who = ps.map(p => ({ p, m: M[p].find(x => x.id === a[0]) })).filter(x => x.m && x.m.got);
    return { a, k, who };
  }).sort((x, y) => (x.who.length || 999) - (y.who.length || 999) || x.k - y.k);
  const me = typeof meName === 'function' ? meName() : null;
  return `<section class="tr"><h1 class="pg-t pg-deck">Trophy room</h1>${championshipRoom()}<p class="tr-sub">Rarest first. Tap a trophy to see who won it and when.</p>${meName() ? '' : '<button type="button" class="tr-sin" data-tr-signin>Sign in to track your next trophy →</button>'}<div class="tr-l">${rows
    .map(({ a, who }) => {
      const myM = me && M[me] ? M[me].find(x => x.id === a[0]) : null,
        stOk = L.full || !TR_STATS.includes(a[0]);
      const st = trStyle(a[0]),
        mine = me && who.some(x => x.p === me),
        pr = me && !mine && myM && stOk ? trProg(me, myM) : null,
        bar = pr && pr[1] > 0 && pr[0] < pr[1] ? trBar(a[0], pr) : '',
        rare = who.length === 1 ? `Only ${esc(who[0].p)}` : who.length ? `${who.length} of ${ps.length}` : 'Nobody yet';
      return `<details class="tr-r${who.length ? '' : ' tr-none'}${mine ? ' tr-mine' : ''}"><summary><span class="tr-i${who.length ? ' on' : ''}" aria-hidden="true">${aIcon(a[3])}</span><span class="tr-n"><b>${esc(a[1])}</b><small>${esc(a[2])}${st ? ` · unlocks the ${esc(st)} card style` : ''}</small>${!L.full && TR_STATS.includes(a[0]) ? '<small class="tr-soon">Needs board stats: counts from Season 2</small>' : ''}</span>${mine ? '<span class="tr-tick" role="img" aria-label="You have this one"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>' : ''}<span class="tr-w">${who
        .slice(0, 5)
        .map(x => trFace(x.p))
        .join(
          ''
        )}${who.length > 5 ? `<i>+${who.length - 5}</i>` : ''}</span><span class="tr-c${who.length === 1 ? ' one' : ''}">${rare}</span>${bar}</summary>
<div class="tr-d">${who.length ? who.map(x => `<span class="tr-dp"><a href="${playerHref(x.p)}"><span class="tr-f">${IMAGES[x.p] ? `<img src="${IMAGES[x.p].sm}" alt="" loading="lazy" decoding="async">` : esc(x.p[0])}</span><b>${esc(x.p)}</b></a>${whenHref(x.m.when) ? `<a class="tr-wk" href="${whenHref(x.m.when)}">${esc(x.m.when)} →</a>` : `<small>${esc(x.m.when || '')}</small>`}</span>`).join('') : '<p>Nobody has this one yet. First to do it gets it.</p>'}</div></details>`;
    })
    .join('')}</div></section>`;
}

function medalStrip(p) {
  const a = lifetimeMedals()[p] || [],
    got = a.filter(x => x.got);
  const near = a
    .filter(x => !x.got)
    .map(x => ({ x, pr: trProg(p, x) }))
    .filter(o => o.pr && o.pr[0] > 0 && o.pr[0] < o.pr[1])
    .sort((u, v) => v.pr[0] / v.pr[1] - u.pr[0] / u.pr[1])
    .slice(0, 4);
  const fmt = o => (/^(ton|ton40|max|fifty|bigco)$/.test(o.x.id) ? `best ${o.pr[0]}, needs ${o.pr[1]}` : `${o.pr[0]} of ${o.pr[1]}`);
  return `<div class="pp-sec tp"><div class="pp-l">Trophies <span>${got.length} of ${ACH.length} · all seasons<a href="#archive" data-rv-trophy>Trophy room →</a></span></div>
<div class="tp-won">${
    got.length
      ? got
          .map(x => {
            const h = whenHref(x.when),
              wk = (/Week \d+/.exec(x.when || '') || [''])[0];
            return h
              ? `<a class="tp-chip" href="${h}" title="${esc(x.desc)}"><span class="tr-i on" aria-hidden="true">${aIcon(x.icon)}</span><b>${esc(x.name)}</b><em>${esc(wk)}</em></a>`
              : `<button class="tp-chip" data-ach="${esc(x.name)}|${esc(x.desc)}|1|${esc(p)}|${esc(x.when)}"><span class="tr-i on" aria-hidden="true">${aIcon(x.icon)}</span><b>${esc(x.name)}</b></button>`;
          })
          .join('')
      : '<span class="tp-none">None yet</span>'
  }</div>
${
  near.length
    ? `<div class="tp-l2">Nearly there</div><div class="tp-near">${near
        .map(o => {
          const st = trStyle(o.x.id),
            pc = Math.round((o.pr[0] / o.pr[1]) * 100);
          return `<div class="tp-bar"><div><b>${esc(o.x.name)}${st ? ` <em>+ ${esc(st)} card style</em>` : ''}</b><span>${fmt(o)}</span></div><i role="progressbar" aria-label="${esc(o.x.name)} progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pc}"><u style="width:${pc}%"></u></i></div>`;
        })
        .join('')}</div>`
    : ''
}</div>`;
}
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-rv-trophy]');
  if (!t) return;
  S.av = 'trophy';
});

/* past season write-ups (owner, 7 Dec): one closed drop-down; inside, a row for EVERY week with that week's winner;
   tap a week for its write-up (or, with none written, the top three). A week entered twice counts once. */
function writeUps(h) {
  const seen = new Set(),
    list = (h.nights || [])
      .slice()
      .sort((a, b) => b.n - a.n || (b.report ? 1 : 0) - (a.report ? 1 : 0))
      .filter(n => !seen.has(n.n) && seen.add(n.n));
  if (!list.length) return '';
  const me = typeof meName === 'function' ? meName() : null,
    ord = ['1st', '2nd', '3rd'];
  const one = n => {
    const rs = [],
      got = new Set();
    (n.r || []).forEach(r => {
      if (!got.has(r.p)) {
        got.add(r.p);
        rs.push(r);
      }
    });
    const w = rs.filter(r => r.f === 1),
      others = w.filter(r => r.p !== me).map(r => esc(r.p)),
      mine = me && w.some(r => r.p === me);
    const face = r => (IMAGES[r.p] ? `<img class="wu-f" src="${IMAGES[r.p].sm}" alt="" loading="lazy" decoding="async">` : '');
    const head = !w.length
      ? esc(n.head || 'Week ' + n.n)
      : mine
        ? `${face({ p: me })}<b class="you-w">YOU</b>${others.length ? ` and <b>${others.join(' and ')}</b> share it!` : ' won it!'}`
        : w.map(r => `${face(r)}<b>${esc(r.p)}</b>`).join(' and ') + (w.length > 1 ? ' share it' : ' won it');
    const vds = rs.filter(r => r.vd),
      top = rs.filter(r => r.f <= 3).sort((a, b) => a.f - b.f || b.tot - a.tot);
    const body =
      (n.report ? `<p class="wu-r">${esc(n.report)}</p>` : '') +
      (vds.length
        ? vds.map(r => `<div class="wu-v"><b>${esc(r.p)}<em>+${r.tot}</em></b><p>${esc(r.vd)}</p></div>`).join('')
        : `<div class="wu-top">${top.map(r => `<span><em>${ord[r.f - 1]}</em><b>${esc(r.p)}</b><i>+${r.tot}</i></span>`).join('')}</div>${n.report ? '' : '<p class="wu-none">No write-up this week.</p>'}`);
    return `<details class="wu"><summary><span class="wu-n">Week ${n.n}</span><span class="wu-h">${head}</span><span class="wu-x" aria-hidden="true">+</span></summary><div class="wu-b">${body}</div></details>`;
  };
  const recent = [];
  list.forEach(n =>
    (n.r || [])
      .filter(r => r.f === 1)
      .forEach(r => {
        if (recent.length < 3 && !recent.includes(r.p)) recent.push(r.p);
      })
  );
  const faces = recent
    .map(p => (IMAGES[p] ? `<img src="${IMAGES[p].sm}" alt="" loading="lazy" decoding="async">` : `<i>${esc(p[0])}</i>`))
    .join('');
  return `<section class="wu-sec"><h2 class="pg-t wk-t">Every week</h2><details class="wu-all"><summary><span class="wu-fs" aria-hidden="true">${faces}</span><span class="wu-s"><b>${list.length} week${list.length === 1 ? '' : 's'}, every winner</b><small>Newest first. Tap a week for its write-up.</small></span><span class="wu-btn"><span class="wu-o">Show all ${list.length}</span><span class="wu-c">Hide weeks</span></span></summary><div class="wu-in">${list.map(one).join('')}</div></details></section>`;
}

/* "Look back at …" opens Hall of fame with that season open and on screen */
document.addEventListener(
  'click',
  e => {
    const a = e.target.closest && e.target.closest('[data-look]');
    if (!a) return;
    S.av = 'champs';
    window.__openSeason = a.getAttribute('data-look');
  },
  true
);
function psOpen() {
  const k = window.__openSeason;
  if (!k) return;
  window.__openSeason = null;
  const d = [...document.querySelectorAll('#app details.ps')].find(x => (x.querySelector('.ps-title') || {}).textContent === k);
  if (!d) return;
  d.open = true;
  setTimeout(() => d.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
}
/* the season's logo in the little circle on the champion's case label */
function slabLogo(u) {
  u = u || (typeof L.logo === 'string' ? L.logo : '');
  return u && /^(https?:|assets\/)[^"'()\s]+$/.test(u) ? `--lg:url('${u}')` : '';
}
/* has this player ever played a week (any season)? The Deck leaves out people who never have */
function everPlayed(p) {
  const H = Object.assign({}, HISTORY || {}, L.history || {});
  return (
    L.nights.some(n => n.r.some(r => r.p === p)) || Object.values(H).some(h => (h.nights || []).some(n => (n.r || []).some(r => r.p === p)))
  );
}

/* "S1 · Week 24" (when a trophy was won) -> that week's page */
function whenHref(w) {
  const m = /S(\d+) · Week (\d+)/.exec(w || '');
  return m ? wkHash(+m[2], +m[1]) : '';
}

/* signed out, the Trophy room offers sign-in so you can see your own ticks and progress bars */
document.addEventListener('click', e => {
  if (e.target.closest && e.target.closest('[data-tr-signin]')) meSignIn();
});
// phones: the Club tab strip swipes, so bring the chosen tab into view and drop the edge fade once scrolled to the end
BDC_HOOK.on(() => {
  document.querySelectorAll('.rv-w').forEach((w) => {
    if (w.dataset.sc) return;
    w.dataset.sc = 1;
    const end = () => w.classList.toggle('rv-end', w.scrollLeft + w.clientWidth >= w.scrollWidth - 4);
    const b = w.querySelector('.rv-seg .on');
    if (b && w.scrollWidth > w.clientWidth) w.scrollLeft = b.offsetLeft + b.offsetWidth / 2 - w.clientWidth / 2;
    end();
    w.addEventListener('scroll', end, { passive: true });
  });
});
