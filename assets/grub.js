(function () {
  var grub = document.getElementById('grub');
  if (!grub) return;

  var list = document.getElementById('grub-menu');
  var msg = document.getElementById('grub-msg');
  var SKINS = [
    { id: 'haiku', name: 'Haiku' },
    { id: 'amiga', name: 'AmigaOS' },
    { id: 'reactos', name: 'ReactOS' },
    { id: 'kde', name: 'KDE 1.x' },
    { id: 'nextstep', name: 'NeXTSTEP' },
    { id: 'commodore', name: 'Commodore 64' },
    { id: 'tui', name: 'Terminal (TUI)' }
  ];
  var TIMEOUT = 8;
  var timer = null;
  var left = 0;
  var sel = 0;

  function saved() {
    try { return localStorage.getItem('gambita-skin') || 'haiku'; } catch (e) { return 'haiku'; }
  }

  function markSel() {
    Array.prototype.forEach.call(list.querySelectorAll('button'), function (b, i) {
      b.setAttribute('aria-selected', i === sel ? 'true' : 'false');
    });
  }

  function tickMsg() {
    msg.textContent = timer ? 'The highlighted entry will be executed automatically in ' + left + 's.' : '';
  }

  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
    tickMsg();
  }

  function start() {
    left = TIMEOUT;
    tickMsg();
    timer = setInterval(function () {
      left -= 1;
      if (left <= 0) { boot(sel); } else { tickMsg(); }
    }, 1000);
  }

  function apply(id) {
    Array.prototype.filter.call(document.body.classList, function (c) { return c.indexOf('skin-') === 0; })
      .forEach(function (c) { document.body.classList.remove(c); });
    document.body.classList.add('skin-' + id);
    document.body.style.removeProperty('--desk');
    try {
      localStorage.setItem('gambita-skin', id);
      localStorage.removeItem('gambita-desk');
    } catch (e) { /* sin almacenamiento */ }
  }

  function hide() {
    grub.hidden = true;
    document.body.classList.remove('grub-open');
    document.removeEventListener('keydown', onKey);
  }

  function boot(i) {
    stop();
    var skin = SKINS[i];
    msg.textContent = '  Booting `' + skin.name + '\' ...';
    apply(skin.id);
    setTimeout(hide, 500);
  }

  function render() {
    list.innerHTML = '';
    SKINS.forEach(function (s, i) {
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'option');
      b.textContent = s.name;
      b.addEventListener('mouseenter', function () { sel = i; markSel(); stop(); });
      b.addEventListener('click', function () { boot(i); });
      li.appendChild(b);
      list.appendChild(li);
    });
    markSel();
  }

  function onKey(e) {
    if (e.key === 'ArrowDown') {
      e.preventDefault(); stop(); sel = (sel + 1) % SKINS.length; markSel();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault(); stop(); sel = (sel - 1 + SKINS.length) % SKINS.length; markSel();
    } else if (e.key === 'Enter') {
      e.preventDefault(); boot(sel);
    } else if (e.key === 'e') {
      e.preventDefault(); stop(); msg.textContent = '  [edit mode not available in this demo]';
    } else if (e.key === 'c') {
      e.preventDefault(); stop(); msg.textContent = '  grub> _';
    } else if (e.key === 'Escape') {
      e.preventDefault(); stop(); msg.textContent = '';
    } else if (e.key !== 'Shift') {
      stop();
    }
  }

  function show() {
    var cur = saved();
    sel = Math.max(0, SKINS.findIndex(function (s) { return s.id === cur; }));
    render();
    grub.hidden = false;
    document.body.classList.add('grub-open');
    document.addEventListener('keydown', onKey);
    start();
  }

  document.addEventListener('gambita:grub', show);

  var params = new URLSearchParams(location.search);
  var q = params.get('skin');
  if (q && SKINS.some(function (s) { return s.id === q; })) {
    apply(q);
    hide();
    return;
  }
  if (params.get('reboot') === '1') {
    try { history.replaceState(null, '', '/'); } catch (e) { /* ignore */ }
  }
  show();
})();
