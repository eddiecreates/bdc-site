/* ---------- motion: subtle, quick, once. Scroll reveals, the table shuffling from last week's order, the race chart drawing when seen, trophies popping in.
   Only transform and opacity; nothing moves for people who ask for reduced motion. ---------- */
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const EASE = 'cubic-bezier(.2,.75,.25,1)';
  /* first load comes in by importance (owner, 13 Dec 2026): the headline and winner card first, then the table, then the
     rest, all inside about a second. After that, blocks simply rise in as they come on screen. */
  const T0 = (window.__bdcT0 = window.__bdcT0 || performance.now());
  let late = 0;
  const firstDelay = el => {
    if (performance.now() - T0 > 1600) return 0;
    if (el.matches('.hero, .chb, .stack > :first-child')) return 0;
    if (el.matches('.lt')) return 220;
    return Math.min(700, 380 + 70 * late++);
  };
  const seen = new IntersectionObserver(
    es => es.forEach(e => {
      if (!e.isIntersecting) return;
      seen.unobserve(e.target);
      e.target._mv?.();
    }),
    { rootMargin: '0px 0px 15% 0px' } // starts just before a block comes on screen, so nothing is ever seen empty
  );
  const watch = (el, fn) => {
    if (el._mv) return;
    el._mv = fn;
    seen.observe(el);
  };
  // the table: each row slides from where it stood last week to where it stands now
  const shuffle = lt => {
    if (!N || N < 2) return;
    const prev = {};
    tableAt(N - 1).forEach((r, i) => (prev[r.name] = i));
    const rows = [...lt.querySelectorAll('.ltr:not(.ltr-h)')];
    const h = rows[1] ? rows[1].getBoundingClientRect().top - rows[0].getBoundingClientRect().top : 48;
    rows.forEach((row, i) => {
      const nm = row.querySelector('.n-nm')?.textContent.trim();
      const was = nm in prev ? prev[nm] : null;
      const from = was === null ? [{ opacity: 0, transform: 'translateX(-12px)' }] : [{ transform: `translateY(${(was - i) * h}px)` }];
      if (was === i) return;
      row.animate([...from, { opacity: 1, transform: 'none' }], { duration: 520, delay: 120 + i * 22, easing: EASE, fill: 'backwards' });
    });
  };
  BDC_HOOK.on(() => {
    const app = document.getElementById('app');
    if (!app) return;
    // panels and sections rise in as they come on screen
    app.querySelectorAll('.stack > section, .stack > .lt, .ppanel, .pp-sec, .plw-r, .fld-body, .box, .wkbox, .rs-card, .nxf').forEach(el => {
      if (el._mv || el.closest('.pcard')) return;
      el.classList.add('mo');
      watch(el, () => {
        const d = firstDelay(el);
        if (d) el.style.transitionDelay = d + 'ms, ' + d + 'ms';
        el.classList.add('mo-in');
      });
    });
    const lt = app.querySelector('.lt');
    if (lt && !lt._sh) {
      lt._sh = 1;
      const o = new IntersectionObserver(es => {
        if (!es[0].isIntersecting) return;
        o.disconnect();
        shuffle(lt);
      }, { threshold: 0.25 });
      o.observe(lt);
    }
    // the race chart draws itself when it comes into view
    const race = document.getElementById('race');
    if (race && race.querySelector('.draw') && !race._dr) {
      race._dr = race.querySelector('svg');
      race.classList.add('mo-wait');
      const o = new IntersectionObserver(es => {
        if (!es[0].isIntersecting) return;
        o.disconnect();
        race.classList.add('mo-go');
      }, { threshold: 0.3 });
      o.observe(race);
    } else if (race && race._dr && race._dr !== race.querySelector('svg')) {
      race._dr = race.querySelector('svg'); // redrawn by a button: draw at once
    }
    // trophies on a player page pop in one after another
    app.querySelectorAll('.tp-won').forEach(w =>
      watch(w, () =>
        [...w.children].forEach((c, i) =>
          c.animate([{ opacity: 0, transform: 'scale(.86)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: i * 45, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'backwards' })
        )
      )
    );
  });
}
