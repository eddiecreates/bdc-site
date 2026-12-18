(function () {
  var URL_ = 'https://script.google.com/macros/s/AKfycbz36QfhA_bojNrHOFexzjzMfWJe6Qa0uSKmZwBIkhglmHln67sbZgjhROwS2JYkcNjV/exec';
  var m = document.getElementById('czm'),
    go = document.getElementById('czm-go'),
    msg = document.getElementById('czm-m'),
    how = document.getElementById('czm-how'),
    who = '',
    sel = {},
    was = '';
  var SW = {
    eggs: 'radial-gradient(circle,#ffb81c 0 26%,#fffdf6 28% 52%,#2b5ea8 55%)',
    slate: 'linear-gradient(180deg,#4a5057,#25292e)',
    mat: 'radial-gradient(circle,#c89a6c,#8a5e36)',
    tint: 'radial-gradient(circle,#d29a78,#6b4430)',
    forge: 'linear-gradient(135deg,#2a2e34,#9aa1ab 40%,#3a3f47 55%,#6b717a 75%,#c2410c)',
    molten: 'radial-gradient(circle at 50% 65%,#fff2a8,#ff7a18 25%,#5a1606 55%,#1a1210)',
    holo: 'conic-gradient(#ff7ad1,#ffe27a,#7dffc9,#76cfff,#c792ff,#ff7ad1)',
    board: 'radial-gradient(circle,#fff36b,#ffb21a 55%,#ff4b1f)',
    flames: 'linear-gradient(0deg,#ffe066,#ff7a1a 45%,#b3160b)',
    chalk: 'linear-gradient(135deg,#20242b,#e9eef5 35%,#7c8593 50%,#fff 65%,#3a414c)',
    rocky: 'radial-gradient(circle at 35% 30%,#bdb8ae,#5b5954)',
    diamond: 'linear-gradient(135deg,#ffffff,#9fc9e6 50%,#e8f6ff)',
    glitter: 'radial-gradient(circle at 30% 30%,#fff 0 8%,transparent 9%),linear-gradient(135deg,#e98bd0,#8f7bf0,#5fd0e8)',
    wood: 'radial-gradient(circle,#1f5f6b 0 22%,transparent 24%) 0 0/8px 8px,repeating-conic-gradient(#7a1a2c 0 25%,#5a0f1e 0 50%) 0 0/8px 8px',
    ton: 'linear-gradient(110deg,#9aa1ab,#fff 50%,#9aa1ab)',
    ice: 'linear-gradient(135deg,#ffd6f2,#bff0ff,#e2ffd0)',
    prism: 'conic-gradient(#ff4d6d,#ffb84d,#f6ff4d,#4dff88,#4de1ff,#6d6dff,#e14dff,#ff4d6d)',
    sig: '#f8fbff',
    streak: '#3BE37A',
    tb: '#8FDFFF',
    neon: 'conic-gradient(#ff3d7f,#ffd23d,#3dff8b,#3dd2ff,#b13dff,#ff3d7f)',
    void: 'radial-gradient(circle,#08020f 45%,#6b2cff)',
    white: '#fff',
    gold: 'radial-gradient(circle at 35% 30%,#fff3c4,#F5C542 45%,#a87412)',
    arena: 'radial-gradient(circle at 50% 0,#fff 0 10%,#4a5ba8 40%,#0b1330)',
    disco: 'radial-gradient(circle at 40% 35%,#fff,#b9a6ff 30%,#3a1460 70%)',
    phoenix: 'radial-gradient(circle at 50% 70%,#fff,#6fd8ff 35%,#123a6b 75%)',
    frozen: 'linear-gradient(180deg,#eaf8ff,#5aa9d6)',
    hypno: 'repeating-radial-gradient(circle,#c8102e 0 2px,#141414 2px 4px,#0a8a3c 4px 6px,#eadcb8 6px 8px)',
    storm: 'linear-gradient(160deg,#1c2030 40%,#cfe0ff 50%,#1c2030 60%)',
    neon: 'radial-gradient(circle,#ff3dbe 0 30%,#1a0f0d 60%)',
    wanted: 'radial-gradient(circle,#e9d3a4 50%,#9c7440)'
  };
  var SLOTS = [['bg', 'Card style']];
  function key(id) {
    return (id || '').split(':')[1] || '';
  }
  function esc(v) {
    return String(v).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  /* badge positions: drag the champion badge (ch) and place rosette (ro) on the preview card; three sizes (BDG in 04) */
  var SIZE = ['Small', 'Medium', 'Large'];
  function bdgStr(o) {
    return ['ch', 'ro']
      .map(function (k) {
        var b = o[k];
        if (b.x != null) return k + '=x' + b.x + 'y' + b.y + 's' + b.n;
        return b.n !== 2 ? k + '=s' + b.n : '';
      })
      .filter(Boolean)
      .join(',');
  }
  function bdgHTML() {
    var card = document.getElementById('czm-card'),
      has = { ch: !!card.querySelector('.pc-ros'), ro: !!card.querySelector('.pc-medal') },
      o = BDC.bdg().parse(sel.bdg);
    if (!has.ch && !has.ro) return '';
    return (
      '<div class="czm-bdg"><h4>Badges</h4><p>Drag a badge on the card to move it. It won’t go over your name, stats or stickers.</p></div>' +
      ['ch', 'ro']
        .filter(function (k) {
          return has[k];
        })
        .map(function (k) {
          return (
            '<div class="czm-bdg"><h4>' +
            (k === 'ch' ? 'Champion badge' : 'Place rosette') +
            '</h4><div class="czm-chips">' +
            SIZE.map(function (lb, i) {
              var no = k === 'ro' && o.ro.x == null && i === 2;
              return '<button data-bdk="' + k + '" data-bdz="' + (i + 1) + '" class="' + (o[k].n === i + 1 ? 'on' : '') + '"' + (no ? ' disabled title="Too big beside the name: drag it somewhere else first"' : '') + '>' + lb + '</button>';
            }).join('') +
            (o[k].x != null ? '<button data-bdk="' + k + '" data-bdr="1">Put it back</button>' : '') +
            '</div></div>'
          );
        })
        .join('')
    );
  }
  /* dragging: the badge follows the finger; anywhere it would cover text, stickers or the other badge, or hang off the
     card, it shows red and drops back to the last good spot */
  var drag = null;
  function hit(a, b) {
    return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  }
  function inset(r, f) {
    var dx = (r.right - r.left) * f,
      dy = (r.bottom - r.top) * f;
    return { left: r.left + dx, right: r.right - dx, top: r.top + dy, bottom: r.bottom - dy };
  }
  /* what a badge must not cover: the name, nickname and place line (their text, not their boxes), the power chip,
     stickers, the shiny tag and the other badge */
  function blocksFor(k) {
    var card = document.getElementById('czm-card'),
      face = card.querySelector('.pc-front'),
      other = card.querySelector(k === 'ch' ? '.pc-medal' : '.pc-ros'),
      blocks = [];
    ['.pc-n1', '.pc-n2', '.pc-n3'].forEach(function (s) {
      var t = face.querySelector(s);
      if (!t || !t.textContent.trim()) return;
      var rg = document.createRange();
      rg.selectNodeContents(t);
      blocks.push(rg.getBoundingClientRect());
    });
    face.querySelectorAll('.pc-pr, .pc-stk > *, .shiny-tag').forEach(function (x) {
      blocks.push(x.getBoundingClientRect());
    });
    if (other) blocks.push(inset(other.getBoundingClientRect(), 0.1));
    return blocks;
  }
  function fits(k) {
    var card = document.getElementById('czm-card'),
      el = card.querySelector(k === 'ch' ? '.pc-ros' : '.pc-medal');
    if (!el) return true;
    var R = card.querySelector('.pc-front').getBoundingClientRect(),
      r = inset(el.getBoundingClientRect(), k === 'ch' ? 0.12 : 0.06),
      bl = blocksFor(k);
    if (r.left < R.left || r.right > R.right || r.top < R.top || r.bottom > R.bottom) return false;
    for (var i = 0; i < bl.length; i++) if (hit(r, bl[i])) return false;
    return true;
  }
  document.getElementById('czm-card').addEventListener('pointerdown', function (e) {
    var el = e.target.closest && e.target.closest('.pc-ros, .pc-medal');
    if (!el || e.button > 0) return;
    e.preventDefault();
    e.stopPropagation();
    var card = document.getElementById('czm-card'),
      face = card.querySelector('.pc-front'),
      k = el.classList.contains('pc-ros') ? 'ch' : 'ro',
      blocks = blocksFor(k);
    if (k === 'ro' && !el.classList.contains('bdg-f')) {
      el.classList.add('bdg-f');
      face.appendChild(el);
    }
    var R = face.getBoundingClientRect(),
      b = el.getBoundingClientRect(),
      o = BDC.bdg().parse(sel.bdg),
      start = { x: ((b.left + b.right) / 2 - R.left) / R.width * 100, y: ((b.top + b.bottom) / 2 - R.top) / R.height * 100 };
    el.classList.add('bdg-xy', 'bdg-drag');
    el.style.setProperty('--bx', start.x);
    el.style.setProperty('--by', start.y);
    drag = { el: el, k: k, R: R, blocks: blocks, dx: e.clientX - (b.left + b.right) / 2, dy: e.clientY - (b.top + b.bottom) / 2, good: start, o: o, moved: false, id: e.pointerId };
    try {
      el.setPointerCapture(e.pointerId);
    } catch (_) {}
  });
  document.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    e.preventDefault();
    drag.moved = true;
    var R = drag.R,
      x = (e.clientX - drag.dx - R.left) / R.width * 100,
      y = (e.clientY - drag.dy - R.top) / R.height * 100;
    drag.el.style.setProperty('--bx', x);
    drag.el.style.setProperty('--by', y);
    var r = inset(drag.el.getBoundingClientRect(), drag.k === 'ch' ? 0.12 : 0.06),
      bad = r.left < R.left || r.right > R.right || r.top < R.top || r.bottom > R.bottom;
    for (var i = 0; !bad && i < drag.blocks.length; i++) bad = hit(r, drag.blocks[i]);
    drag.el.classList.toggle('bdg-bad', bad);
    if (!bad) drag.good = { x: x, y: y };
  });
  function dragEnd(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var d = drag;
    drag = null;
    if (!d.moved && d.o[d.k].x == null) return draw();
    d.o[d.k].x = Math.round(d.good.x);
    d.o[d.k].y = Math.round(d.good.y);
    sel.bdg = bdgStr(d.o);
    how.innerHTML = 'Badge moved. Save to keep it.';
    draw();
  }
  document.addEventListener('pointerup', dragEnd);
  document.addEventListener('pointercancel', dragEnd);
  function draw() {
    var un = BDC.czUnlocked(who);
    document.getElementById('czm-card').innerHTML = BDC.card(who, 190, { cz: sel, nowear: 1 });
    document.getElementById('czm-rows').innerHTML = SLOTS.map(function (s) {
      var items = BDC.czItems(s[0]);
      return (
        '<div class="czm-row"><div class="czm-chips"><button data-czs="' +
        s[0] +
        '" data-czi="" class="' +
        (!sel[s[0]] ? 'on' : '') +
        '"><i></i>Plain</button>' +
        items
          .map(function (x) {
            var k = key(x.id).replace(/\d+$/, ''),
              lock = un.indexOf(x.id) < 0,
              bg = x.col || SW[k] || '#2a2f38';
            return (
              '<button data-czs="' +
              s[0] +
              '" data-czi="' +
              x.id +
              '" data-how="' +
              esc(x.how) +
              '" data-lbl="' +
              esc(x.label) +
              '" class="' +
              (sel[s[0]] === x.id ? 'on' : '') +
              (lock ? ' lock' : '') +
              '"><i style="background:' +
              bg +
              '"></i>' +
              esc(x.label) +
              '</button>'
            );
          })
          .join('') +
        '</div></div>'
      );
    }).join('') + bdgHTML();
    var locked = SLOTS.some(function (s) {
      return sel[s[0]] && un.indexOf(sel[s[0]]) < 0;
    });
    go.disabled = locked || JSON.stringify(sel) === was;
    go.textContent = locked ? 'Locked' : go.textContent === 'Locked' ? 'Save' : go.textContent;
  }
  function close() {
    m.hidden = true;
    document.body.style.overflow = '';
  }
  function open(p) {
    if (!window.BDC || !BDC.st()[p]) return;
    who = p;
    var lk = BDC.czLook(p);
    sel = { bg: lk.bg, bdg: bdgStr(lk.bdg) };
    was = JSON.stringify(sel);
    document.getElementById('czm-t').textContent = p;
    msg.textContent = '';
    go.textContent = 'Save';
    var n = BDC.czUnlocked(p).filter(function (i) {
      return i.indexOf('bg:') === 0;
    }).length;
    how.innerHTML = n
      ? 'You’ve unlocked <b>' + n + '</b> of ' + BDC.czItems('bg').length + '. Tap one to try it on. Locked ones show how to get them.'
      : 'None unlocked yet. Tap any of them to see how to get it.' + (BDC.czUnlocked(p).indexOf('fin:sig') > -1 ? '' : '');
    m.hidden = false;
    draw();
  }
  document.addEventListener(
    'click',
    function (e) {
      var b = e.target.closest && e.target.closest('[data-cz]');
      if (!b) return;
      e.preventDefault();
      e.stopPropagation();
      open(b.getAttribute('data-cz'));
    },
    true
  );
  m.addEventListener('click', function (e) {
    if (e.target === m) return close();
    var bd = e.target.closest('[data-bdk]');
    if (bd) {
      if (bd.disabled) return;
      var o = BDC.bdg().parse(sel.bdg),
        k = bd.getAttribute('data-bdk');
      if (bd.hasAttribute('data-bdz')) o[k].n = +bd.getAttribute('data-bdz');
      if (bd.hasAttribute('data-bdr')) o[k].x = o[k].y = null;
      if (k === 'ro' && o.ro.x == null && o.ro.n === 3) o.ro.n = 2;
      var before = sel.bdg;
      sel.bdg = bdgStr(o);
      draw();
      // a moved badge made bigger must still clear the text: if it doesn't, keep the old size
      if (bd.hasAttribute('data-bdz') && o[k].x != null && !fits(k)) {
        sel.bdg = before;
        draw();
        how.innerHTML = 'No room for that size there. Drag the badge somewhere with more space first.';
      }
      return;
    }
    var c = e.target.closest('[data-czs]');
    if (!c) return;
    var id = c.getAttribute('data-czi'),
      slot = c.getAttribute('data-czs');
    if (c.classList.contains('lock')) {
      // locked styles can be tried on (users, 18 Dec 2026); Save stays off while one is showing (draw)
      sel[slot] = id;
      draw();
      how.innerHTML =
        'Trying on <b>' +
        c.getAttribute('data-lbl') +
        '</b>. It’s locked, so you can’t save it yet. To unlock it: ' +
        esc(c.getAttribute('data-how')).replace(/^./, function (x) {
          return x.toLowerCase();
        }) +
        '. <a href="#archive" data-trophy="' +
        esc(who) +
        '">See your trophies →</a>';
      return;
    }
    sel[slot] = id;
    how.innerHTML = id
      ? '<b>' +
        c.getAttribute('data-lbl') +
        '</b>. Unlocked: ' +
        esc(c.getAttribute('data-how')).replace(/^./, function (x) {
          return x.toLowerCase();
        }) +
        '. <a href="#archive" data-trophy="' +
        esc(who) +
        '">See your trophies →</a>'
      : 'Plain background, as it comes.';
    draw();
  });
  document.getElementById('czm-x').onclick = close;
  document.addEventListener('keydown', function (e) {
    if (!m.hidden && e.key === 'Escape') close();
  });
  go.onclick = function () {
    if (go.disabled) return;
    go.disabled = true;
    go.textContent = 'Saving…';
    msg.textContent = '';
    var done = function () {
      try {
        var cz = (BDC.L.cz = BDC.L.cz || {});
        cz.looks = cz.looks || {};
        cz.looks[who] = { bg: sel.bg || '', bdg: sel.bdg || '' };
        (globalThis.__CZ_SAVED = globalThis.__CZ_SAVED || {})[who] = 1;
      } catch (_) {}
      go.textContent = 'Saved';
      msg.textContent = 'Saved. That’s your card now.';
      setTimeout(function () {
        close();
        try {
          var pc = document.querySelector('.pull .pcard');
          if (pc) {
            var w = parseInt(pc.style.width, 10) || 300,
              t = document.createElement('div');
            t.innerHTML = BDC.card(who, w);
            pc.replaceWith(t.firstElementChild);
          }
          if (!document.querySelector('.pull, #mb')) BDC.rerender();
        } catch (_) {}
      }, 900);
    };
    if (globalThis.__CZ_DEMO) return done();
    var bdgChanged = JSON.parse(was).bdg !== sel.bdg;
    fetch(URL_, { method: 'POST', body: JSON.stringify({ player: who, look: { bg: sel.bg || '', badges: sel.bdg || '' } }) })
      .then(function (r) {
        return r.json();
      })
      .then(function (j) {
        if (!j || !j.ok) throw new Error((j && j.error) || 'failed');
        // an older sheet script saves the style but not badge positions (it doesn't answer with them)
        if (bdgChanged && j.badges === undefined) throw new Error('badge positions can’t be saved yet, ask Eddie');
        done();
      })
      .catch(function (e) {
        go.disabled = false;
        go.textContent = 'Try again';
        msg.textContent =
          'Couldn’t save it' + (e && e.message && e.message !== 'failed' ? ' (' + e.message + ')' : '') + '. Please try again.';
      });
  };
})();
