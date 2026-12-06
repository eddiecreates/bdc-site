/* ---------- Design review preview: baddarts.club/?compare shows an Old / New switch. Nothing changes for anyone else ---------- */
(() => {
  if (!/[?&]compare(?:[=&]|$)/.test(location.search)) return;
  const CSS = `
html.v2{--muted:#9aa3ad;--v2-pan:#15181e;--v2-line:#262b34;--v2-ink:#f2f4f6;--v2-soft:#c9ced4}
/* 1. one panel spec everywhere (the cards stay special) */
html.v2 :is(.lt,.fld-body,.wkbox,.box,.ppanel,.al-r,.pq,.bkl,.plaque,.pwt,.pkp,.sts-w,.rg-t,.att-rules,.wr-row){background:var(--v2-pan)!important;border:1px solid var(--v2-line)!important;border-radius:14px!important;box-shadow:none!important;background-image:none!important}
html.v2 .fld-p :is(.pwt,.pkp,.sts-w){border:0!important;background:transparent!important}
/* hero: four mismatched tiles become one row of identical stat tiles */
html.v2 .tk.ws{transform:none!important;rotate:none!important;background:var(--v2-pan)!important;border:1px solid var(--v2-line)!important;border-radius:12px!important;box-shadow:none!important;color:var(--v2-ink)!important;filter:none!important}
html.v2 .tk.ws::before,html.v2 .tk.ws::after{display:none!important}
html.v2 .tk.ws *{color:var(--v2-ink)!important;text-shadow:none!important;-webkit-text-stroke:0!important;background-image:none!important}
html.v2 .tk.ws.ws-bubble,html.v2 .tk.ws.ws-bubble *:not(.wst-pod *){background-color:transparent!important;border-color:transparent!important;box-shadow:none!important}
html.v2 .tk.ws.ws-bubble{background:var(--v2-pan)!important;border:1px solid var(--v2-line)!important}
html.v2 body :is(.hx-lede,.hx-lede *){text-align:left!important}
html.v2 :is(.ws-elec,.ws-sling) *{background-color:transparent!important;border-color:transparent!important;box-shadow:none!important}
html.v2 :is(.ws-elec,.ws-sling){background:var(--v2-pan)!important;border:1px solid var(--v2-line)!important}
html.v2 .pq{min-height:0!important;height:auto!important;display:block!important}
html.v2 .pq-in{position:static!important;inset:auto!important;transform:none!important}
html.v2 body .plaques{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(150px,1fr))!important;gap:10px!important}
html.v2 body .pq{padding:16px!important;margin:0!important}
html.v2 body .pq-in{background:none!important;border:0!important;box-shadow:none!important;padding:0!important;margin:0!important}
html.v2 .tk.ws :is(b,strong,.big,.ws-n,h3,h4){font-family:'Barlow Condensed',sans-serif!important;font-style:normal!important}
html.v2 .tk.ws small,html.v2 .tk.ws .ws-k{font:600 12px/1.2 Inter,sans-serif!important;text-transform:none!important;letter-spacing:0!important;color:var(--muted)!important}
html.v2 .ws-elec :is(b,strong,.big){color:#5BD66B!important}
html.v2 .ws-sling :is(b,strong,.big){color:#FF7A7A!important}
/* 2. accent discipline: gold only for 1st / trophies; one white primary button; neutral controls */
html.v2 .btn.share-wk{background:var(--v2-ink)!important;color:#111!important;border-color:var(--v2-ink)!important}
html.v2 .btn{box-shadow:none!important}
html.v2 .fld-t{background:transparent!important;border:0!important;border-bottom:2px solid transparent!important;border-radius:0!important;color:var(--muted)!important;box-shadow:none!important}
html.v2 .fld-t.on{color:var(--v2-ink)!important;border-bottom-color:var(--v2-ink)!important;background:transparent!important}
html.v2 .fld-tabs{gap:18px!important;margin-bottom:10px!important;border-bottom:1px solid var(--v2-line)}
html.v2 .race-w button,html.v2 .race-w .chip{box-shadow:none!important}
html.v2 .race-w :is(button.on,.on){background:var(--v2-ink)!important;color:#111!important;border-color:var(--v2-ink)!important}
html.v2 .pg-t::before{display:none!important}
/* 3. typography: Kanit for titles and names only; labels in Inter, sentence case, no tracking; no centred paragraphs */
html.v2 :is(.kick,.ltr-h,.ltr-h span,.sts-t th button,.pq-l,.bkl-t,.hw-n,.pwt th,.pkp th,.wkp-k,.fld-t,.pg-sub,.lbl,.hx-k){font-family:Inter,sans-serif!important;text-transform:none!important;letter-spacing:0!important;font-style:normal!important;font-weight:600!important}
html.v2 .fld-t{font-size:15px!important}
html.v2 .ltr-h span,html.v2 .sts-t th button{font-size:12px!important}
html.v2 :is(.hx-lede,.hero p,.wkbox p,.lede,p){text-align:left!important}
html.v2 .tk.ws.ws-bubble :is(q,p,div,span){font-family:Inter,sans-serif!important;font-style:italic!important;font-weight:600!important;text-align:left!important}
/* 4. no headings said twice inside folder panels */
html.v2 .fld-p :is(h2.pg-t,.kick,.pg-sub){display:none!important}
html.v2 .fld-p .sts>div:first-child{display:none!important}
/* 5. season records: compact number tiles, no repeated giant cut-outs */
html.v2 .plaques{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(200px,1fr))!important;gap:12px!important}
html.v2 .pq{padding:18px!important;min-height:0!important;transform:none!important}
html.v2 .pq-clip,html.v2 .pq-screw{display:none!important}
html.v2 .pq-in{padding:0!important;max-width:none!important}
html.v2 .pq-l{font-size:12px!important;color:var(--muted)!important}
html.v2 .pq-n{font:700 40px/1 'Barlow Condensed',sans-serif!important;font-style:normal!important;color:var(--v2-ink)!important;background:none!important;-webkit-text-fill-color:currentColor!important}
html.v2 .pq-s{color:var(--v2-soft)!important;font-size:13px!important}
/* 6. the Baddy Power line under each week: dark, on-system */
html.v2 .bkl{color:var(--v2-soft)!important;padding:12px 14px!important}
html.v2 .bkl *{color:inherit}
html.v2 .bkl-t{background:transparent!important;color:#5BD66B!important;padding:0!important;font-size:12px!important}
html.v2 .bkl b{color:var(--v2-ink)!important}
/* 7. data: readable axes; absences as a dot, colour only for wins */
html.v2 #race text,html.v2 .race-w text{font-size:11px!important;fill:rgba(255,255,255,.6)!important}
html.v2 .ltr .f i.x{border:0!important;background:transparent!important;position:relative}
html.v2 .ltr .f i.x::after{content:"";position:absolute;left:50%;top:50%;width:4px;height:4px;margin:-2px 0 0 -2px;border-radius:50%;background:#3a404b}
html.v2 .ltr .f i:not(.w):not(.x){background:#1d2129!important;color:var(--v2-soft)!important}
/* 8. one spacing rhythm */
html.v2 .stack{display:flex!important;flex-direction:column!important;gap:48px!important}
html.v2 .stack>*{margin-top:0!important;margin-bottom:0!important}
@media (min-width:761px){html.v2 .stack{gap:72px!important}}
html.v2 :is(.fld-body,.lt,.wkbox,.box){padding:20px!important}
@media (min-width:761px){html.v2 :is(.fld-body,.lt,.wkbox,.box){padding:24px!important}}
/* 9. legible small text */
html.v2 .tabbar a{font-size:12px!important}
html.v2 :is(.pwr .nq,.pwr small,.sts-mv){color:var(--muted)!important}
/* 10. a shorter Home: graph and power live on Results, one link here */
html.v2 body.at-home-page .stack>.fld{display:none!important}
html.v2 .v2-more{display:flex;justify-content:center}
html.v2 .v2-more a{font:600 15px/1 Inter,sans-serif;color:var(--v2-ink);text-decoration:none;padding:14px 20px;border:1px solid var(--v2-line);border-radius:999px;background:var(--v2-pan)}
html:not(.v2) .v2-more{display:none}
/* the switch */
.v2-sw{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom));z-index:9999;display:flex;gap:4px;padding:4px;border-radius:999px;background:#0b0d10;border:1px solid #3a404b;box-shadow:0 10px 30px rgba(0,0,0,.6)}
@media (min-width:761px){.v2-sw{bottom:56px}}
.v2-sw button{all:unset;cursor:pointer;padding:10px 18px;border-radius:999px;font:700 14px/1 Inter,sans-serif;color:#9aa3ad}
.v2-sw button.on{background:#f2f4f6;color:#111}
.v2-sw button:focus-visible{outline:2px solid #f2f4f6;outline-offset:2px}`;
  const st = document.createElement('style'); st.id = 'v2-preview'; st.textContent = CSS;
  const put = () => { document.body.appendChild(st); if (!document.querySelector('.v2-sw')) document.body.appendChild(sw); };
  let on = true; try { on = localStorage.getItem('bdc_v2') !== '0'; } catch (_) {}
  const sw = document.createElement('div'); sw.className = 'v2-sw'; sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', 'Compare designs');
  sw.innerHTML = '<button type="button" data-v="0">Old</button><button type="button" data-v="1">New</button>';
  const set = v => { on = v; document.documentElement.classList.toggle('v2', on); sw.querySelectorAll('button').forEach(b => b.classList.toggle('on', (b.dataset.v === '1') === on)); try { localStorage.setItem('bdc_v2', on ? '1' : '0'); } catch (_) {} };
  sw.addEventListener('click', e => { const b = e.target.closest('button'); if (b) set(b.dataset.v === '1'); });
  set(on);
  const tick = () => {
    if (!document.body) return;
    if (st.parentNode !== document.body || st.nextElementSibling && st.nextElementSibling.tagName === 'STYLE') put();
    const home = /^(#home)?$/.test(location.hash) || location.hash === '#';
    document.body.classList.toggle('at-home-page', home);
    const stack = home && document.querySelector('#app .stack');
    /* in the new design the graph and power panels live on Results */
    if (on && /^#(nights|results|week-)/.test(location.hash)) try { const app = document.getElementById('app'), host = app && (app.querySelector('.stack') || app);
      if (host && !host.querySelector('.v2-panels')) { const w = document.createElement('div'); w.className = 'v2-panels'; w.style.cssText = 'display:flex;flex-direction:column;gap:inherit'; w.innerHTML = seasonPanels(); host.appendChild(w); try { drawRace(); } catch (_) {} } } catch (e) { console.error('v2 panels', e && e.message); }
    if (stack && !stack.querySelector('.v2-more')) { const d = document.createElement('div'); d.className = 'v2-more'; d.innerHTML = '<a href="#nights">Season in numbers →</a>'; stack.appendChild(d); }
  };
  if (typeof BDC_HOOK !== 'undefined') BDC_HOOK.on(tick); else setInterval(tick, 800);
  addEventListener('DOMContentLoaded', put);
})();
