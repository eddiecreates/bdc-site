(function () {
  /* Edit profile (owner, 10 Dec): card photo (opens the photo pop-up), nickname, darts, dart weight and favourite double, one Save.
     The sign-in pass or PIN is added by the fetch wrapper in 19-card-edits.js; the sheet script saves to the Players tab. */
  var URL_ = 'https://script.google.com/macros/s/AKfycbz36QfhA_bojNrHOFexzjzMfWJe6Qa0uSKmZwBIkhglmHln67sbZgjhROwS2JYkcNjV/exec';
  var $ = function (id) {
    return document.getElementById(id);
  };
  var m = $('nkm'),
    inp = $('nkm-i'),
    dIn = $('nkm-d'),
    wIn = $('nkm-w'),
    fIn = $('nkm-f'),
    go = $('nkm-go'),
    msg = $('nkm-m'),
    cnt = $('nkm-c'),
    who = '',
    was = {};
  fIn.innerHTML =
    '<option value="">–</option>' +
    Array.from({ length: 20 }, function (_, i) {
      return '<option>D' + (20 - i) + '</option>';
    }).join('') +
    '<option value="BULL">Bull</option>';
  function clean(v, n) {
    return String(v || '')
      .replace(/[<>\u0000-\u001f]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, n);
  }
  function now() {
    return {
      nick: clean(inp.value, 32),
      darts: clean(dIn.value, 32),
      weight: String(wIn.value || '')
        .replace(/[^\d.]/g, '')
        .slice(0, 4),
      dbl: fIn.value
    };
  }
  function sync() {
    var v = now();
    cnt.textContent = inp.value.length + ' / 32';
    var wOk = !v.weight || (+v.weight >= 10 && +v.weight <= 50);
    go.disabled = !v.nick || !wOk || (v.nick === was.nick && v.darts === was.darts && v.weight === was.weight && v.dbl === was.dbl);
    msg.textContent = wOk ? '' : 'Dart weight should be between 10 and 50 grams.';
  }
  function close() {
    m.hidden = true;
    document.body.style.overflow = '';
  }
  function open(p) {
    var L = (window.BDC && BDC.L) || {},
      k = (L.kit || {})[p] || {};
    who = p;
    was = { nick: (L.nicks || {})[p] || '', darts: k.darts || '', weight: k.weight || '', dbl: k.dbl || '' };
    $('nkm-t').textContent = p;
    inp.value = was.nick;
    dIn.value = was.darts;
    wIn.value = was.weight;
    fIn.value = was.dbl;
    var src = window.BDC && BDC.photo ? BDC.photo(p) : '',
      img = $('nkm-img');
    img.hidden = !src;
    if (src) img.src = src;
    $('nkm-photo').setAttribute('data-photo-of', p);
    msg.textContent = '';
    go.textContent = 'Save';
    m.hidden = false;
    document.body.style.overflow = 'hidden';
    sync();
  }
  document.addEventListener(
    'click',
    function (e) {
      var b = e.target.closest && e.target.closest('[data-nick]');
      if (!b) return;
      e.preventDefault();
      e.stopPropagation();
      open(b.getAttribute('data-nick'));
    },
    true
  );
  /* Change photo: close this and open the photo pop-up for the same player */
  $('nkm-photo').onclick = function () {
    var p = who;
    close();
    var t = document.createElement('button');
    t.setAttribute('data-photo', p);
    t.hidden = true;
    document.body.appendChild(t);
    t.click();
    t.remove();
  };
  $('nkm-x').onclick = close;
  m.addEventListener('click', function (e) {
    if (e.target === m) close();
  });
  document.addEventListener('keydown', function (e) {
    if (m.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Enter' && e.target.tagName === 'INPUT' && !go.disabled) go.onclick();
  });
  [inp, dIn, wIn].forEach(function (x) {
    x.addEventListener('input', sync);
  });
  fIn.addEventListener('change', sync);
  go.onclick = function () {
    var v = now();
    if (go.disabled) return;
    go.disabled = true;
    go.textContent = 'Saving…';
    msg.textContent = '';
    fetch(URL_, {
      method: 'POST',
      body: JSON.stringify({ player: who, nickname: v.nick, kit: { darts: v.darts, weight: v.weight, dbl: v.dbl } })
    })
      .then(function (r) {
        return r.json();
      })
      .then(function (j) {
        if (!j || !j.ok) throw new Error((j && j.error) || 'failed');
        var nv = j.nickname || v.nick,
          kit = j.kit || { darts: v.darts, weight: v.weight, dbl: v.dbl };
        try {
          BDC.L.nicks = BDC.L.nicks || {};
          BDC.L.nicks[who] = nv;
          BDC.L.kit = BDC.L.kit || {};
          BDC.L.kit[who] = kit;
          var st = BDC.st();
          if (st[who]) st[who].nick = nv.toUpperCase();
        } catch (_) {}
        go.textContent = 'Saved';
        msg.textContent = 'Done! Your profile is updated.';
        var old = was.nick;
        was = { nick: nv, darts: kit.darts, weight: kit.weight, dbl: kit.dbl };
        setTimeout(function () {
          close();
          try {
            if (document.querySelector('.pull, #mb'))
              document.querySelectorAll('.pull, #mb').forEach(function (root) {
                var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT),
                  n;
                while ((n = w.nextNode())) {
                  if (old && n.nodeValue.indexOf(old) > -1) n.nodeValue = n.nodeValue.split(old).join(nv);
                  if (old && n.nodeValue.indexOf(old.toUpperCase()) > -1)
                    n.nodeValue = n.nodeValue.split(old.toUpperCase()).join(nv.toUpperCase());
                }
              });
            else BDC.rerender();
          } catch (_) {}
        }, 1200);
      })
      .catch(function (e) {
        go.disabled = false;
        go.textContent = 'Try again';
        msg.textContent =
          'Couldn’t save it' + (e && e.message && e.message !== 'failed' ? ' (' + e.message + ')' : '') + '. Please try again.';
      });
  };
})();
