/* ---------- feature switches (16 Dec 2026) ----------
   Each new feature is Off, Owner preview (Eddie's own account only) or Public. The real switches are the Flags tab in the
   private PIN sheet; the sheet script answers what this visitor may use and enforces it for everything private (Ask Coach,
   ranked scores). Here they only show or hide the way in. Until the script answers, the last answer on this device is
   used; with none, everything new stays hidden. */
/* Friday 18 Dec release = fixes only (owner): the new features stay parked, so no switch calls go out. To open them,
   revert the commit 'Release: fixes only' (puts back assets/iq and sets this to true), then redeploy. */
const BDC_FEATURES_LIVE = false;
const BDC_FEAT_URL = 'https://script.google.com/macros/s/AKfycbz36QfhA_bojNrHOFexzjzMfWJe6Qa0uSKmZwBIkhglmHln67sbZgjhROwS2JYkcNjV/exec';
const BDC_FLAGS = (() => {
  const K = 'bdc_flags',
    read = () => {
      try {
        const j = JSON.parse(localStorage.getItem(K) || 'null');
        return j && j.who === who() ? j : null;
      } catch (_) {
        return null;
      }
    },
    who = () => {
      try {
        if (window.BDC_TEST_ME !== undefined) return window.BDC_TEST_ME || '';
        const j = JSON.parse(localStorage.getItem('bdc_pass') || 'null');
        return j && j.exp > Date.now() ? j.player : '';
      } catch (_) {
        return '';
      }
    };
  let F = read() || { who: who(), flags: {}, preview: {} };
  const fns = [];
  const on = k => !!(F.who === who() && F.flags && F.flags[k] === true);
  const preview = k => !!(F.preview && F.preview[k]);
  /* one call to the sheet script; answers are plain JSON. The pass goes in the body, never the address. */
  const call = async (body, ms = 20000) => {
    const ctl = new AbortController(),
      t = setTimeout(() => ctl.abort(), ms);
    try {
      let pass = '';
      try {
        pass = (JSON.parse(localStorage.getItem('bdc_pass') || 'null') || {}).pass || '';
      } catch (_) {}
      const r = await fetch(BDC_FEAT_URL, { method: 'POST', body: JSON.stringify(Object.assign({ pass }, body)), signal: ctl.signal });
      return await r.json();
    } finally {
      clearTimeout(t);
    }
  };
  const refresh = async () => {
    if (!BDC_FEATURES_LIVE) return;
    try {
      const r = await call({ feat: 'flags' }, 12000);
      if (!r || r.ok !== true || !r.flags) return;
      const next = { who: who(), flags: { iq: r.flags.iq === true, coach: r.flags.coach === true, ranked: r.flags.ranked === true }, preview: r.preview || {} };
      const changed = JSON.stringify(next) !== JSON.stringify(F);
      F = next;
      try {
        localStorage.setItem(K, JSON.stringify(F));
      } catch (_) {}
      if (changed) fns.forEach(f => f());
    } catch (_) {}
  };
  /* signed in, out or as someone else: forget the old answer straight away */
  const reset = () => {
    F = { who: who(), flags: {}, preview: {} };
    try {
      localStorage.removeItem(K);
    } catch (_) {}
    fns.forEach(f => f());
    refresh();
  };
  return { on, preview, refresh, reset, call, onChange: f => fns.push(f) };
})();
