(function () {
  var URL_ = 'https://script.google.com/macros/s/AKfycbz36QfhA_bojNrHOFexzjzMfWJe6Qa0uSKmZwBIkhglmHln67sbZgjhROwS2JYkcNjV/exec';
  var m = document.getElementById('phm'),
    f = document.getElementById('phm-f'),
    pv = document.getElementById('phm-pv'),
    go = document.getElementById('phm-go'),
    msg = document.getElementById('phm-m'),
    who = '',
    data = '';
  function reset() {
    data = '';
    f.value = '';
    go.disabled = true;
    go.textContent = 'Send for approval';
    msg.textContent = '';
    pv.querySelectorAll('img').forEach(function (x) {
      x.remove();
    });
    document.getElementById('phm-hint').hidden = false;
  }
  function open(p) {
    who = p;
    reset();
    document.getElementById('phm-t').textContent = p;
    m.hidden = false;
  }
  function close() {
    m.hidden = true;
  }
  document.addEventListener(
    'click',
    function (e) {
      var b = e.target.closest && e.target.closest('[data-photo]');
      if (!b) return;
      e.preventDefault();
      e.stopPropagation();
      open(b.getAttribute('data-photo'));
    },
    true
  );
  document.getElementById('phm-x').onclick = close;
  m.addEventListener('click', function (e) {
    if (e.target === m) close();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !m.hidden) close();
  });
  f.onchange = function () {
    var file = f.files && f.files[0];
    if (!file) return;
    msg.textContent = 'Preparing…';
    var img = new Image(),
      u = URL.createObjectURL(file);
    img.onload = function () {
      var s = Math.min(1, 1800 / Math.max(img.naturalWidth, img.naturalHeight)),
        c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * s);
      c.height = Math.round(img.naturalHeight * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      data = c.toDataURL('image/jpeg', 0.88);
      URL.revokeObjectURL(u);
      if (Math.min(img.naturalWidth, img.naturalHeight) < 500) {
        msg.textContent = 'That photo is quite small, so the card may look soft.';
      } else msg.textContent = '';
      pv.querySelectorAll('img').forEach(function (x) {
        x.remove();
      });
      var el = new Image();
      el.src = data;
      el.alt = '';
      pv.appendChild(el);
      document.getElementById('phm-hint').hidden = true;
      go.disabled = false;
    };
    img.onerror = function () {
      msg.textContent = 'Couldn’t read that file. Try a JPEG or PNG photo.';
    };
    img.src = u;
  };
  go.onclick = function () {
    if (!data || go.disabled) return;
    go.disabled = true;
    go.textContent = 'Sending…';
    msg.textContent = '';
    fetch(URL_, { method: 'POST', body: JSON.stringify({ player: who, image: data }) })
      .then(function (r) {
        return r.json();
      })
      .then(function (j) {
        if (j && j.ok) {
          go.textContent = 'Sent';
          msg.textContent = 'Thanks! Your new photo goes on your card once it’s approved.';
          setTimeout(close, 2600);
        } else {
          throw new Error((j && j.error) || 'failed');
        }
      })
      .catch(function (e) {
        go.disabled = false;
        go.textContent = 'Try again';
        msg.textContent =
          'Couldn’t send it' + (e && e.message && e.message !== 'failed' ? ' (' + e.message + ')' : '') + '. Please try again.';
      });
  };
})();
