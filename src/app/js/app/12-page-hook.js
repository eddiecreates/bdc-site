/* ---------- shared page hook: one watcher for the whole site, run once per frame after anything renders ---------- */
const BDC_HOOK = (() => {
  const fns = [];
  let t = 0;
  const run = () => {
    t = 0;
    fns.forEach(f => {
      try {
        f();
      } catch (e) {
        console.error(e);
      }
    });
  };
  const go = () => {
    if (!t) t = requestAnimationFrame(run);
  };
  new MutationObserver(go).observe(document.documentElement, { childList: true, subtree: true });
  addEventListener('hashchange', go);
  addEventListener('resize', go);
  return {
    on: f => {
      fns.push(f);
      go();
    },
    go
  };
})();
