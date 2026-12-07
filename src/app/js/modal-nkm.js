(function () {
  var URL_ = 'https://script.google.com/macros/s/AKfycbz36QfhA_bojNrHOFexzjzMfWJe6Qa0uSKmZwBIkhglmHln67sbZgjhROwS2JYkcNjV/exec', m = document.getElementById('nkm'), inp = document.getElementById('nkm-i'), go = document.getElementById('nkm-go'), msg = document.getElementById('nkm-m'), cnt = document.getElementById('nkm-c'), who = '', was = '';
  function clean(v) { return String(v || '').replace(/[<>\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 32); }
  function sync() { var v = clean(inp.value); cnt.textContent = inp.value.length + ' / 32'; go.disabled = !v || v === was; }
  function close() { m.hidden = true; document.body.style.overflow = ''; }
  function open(p) { who = p; was = ((window.BDC && BDC.L.nicks) || {})[p] || ''; document.getElementById('nkm-t').textContent = p; inp.value = was; msg.textContent = ''; go.textContent = 'Save'; m.hidden = false; sync(); setTimeout(function () { inp.focus(); inp.select(); }, 50); }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-nick]'); if (!b) return; e.preventDefault(); e.stopPropagation(); open(b.getAttribute('data-nick')); }, true);
  document.getElementById('nkm-x').onclick = close;
  m.addEventListener('click', function (e) { if (e.target === m) close(); });
  document.addEventListener('keydown', function (e) { if (!m.hidden && e.key === 'Escape') close(); if (!m.hidden && e.key === 'Enter' && !go.disabled) go.onclick(); });
  inp.addEventListener('input', sync);
  go.onclick = function () {
    var v = clean(inp.value); if (!v || go.disabled) return; go.disabled = true; go.textContent = 'Saving…'; msg.textContent = '';
    fetch(URL_, { method: 'POST', body: JSON.stringify({ player: who, nickname: v }) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || !j.ok) throw new Error(j && j.error || 'failed');
        try { BDC.L.nicks = BDC.L.nicks || {}; BDC.L.nicks[who] = j.nickname || v; var st = BDC.st(); if (st[who]) st[who].nick = (j.nickname || v).toUpperCase(); } catch (_) {}
        go.textContent = 'Saved'; msg.textContent = 'Done! ' + who + ' is now ' + (j.nickname || v) + '.';
        setTimeout(function () { close(); try { var nv = j.nickname || v; document.querySelectorAll('.pull, #mb').forEach(function (root) { var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) { if (was && n.nodeValue.indexOf(was) > -1) n.nodeValue = n.nodeValue.split(was).join(nv); if (was && n.nodeValue.indexOf(was.toUpperCase()) > -1) n.nodeValue = n.nodeValue.split(was.toUpperCase()).join(nv.toUpperCase()); } }); was = nv; if (!document.querySelector('.pull, #mb')) BDC.rerender(); } catch (_) {} }, 1200);
      })
      .catch(function (e) { go.disabled = false; go.textContent = 'Try again'; msg.textContent = 'Couldn’t save it' + (e && e.message && e.message !== 'failed' ? ' (' + e.message + ')' : '') + '. Please try again.'; });
  };
})();