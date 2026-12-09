(function () {
  var clock = document.getElementById('clock');
  if (clock) {
    var tick = function () {
      var d = new Date();
      clock.textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
      clock.setAttribute('datetime', d.toISOString());
    };
    tick();
    setInterval(tick, 15000);
  }

  var desk = document.querySelector('.desktop');
  if (!desk) return;

  var taskbar = document.getElementById('taskbar');
  var reopen = document.getElementById('reopen');
  var wins = Array.prototype.slice.call(desk.querySelectorAll('.window'));
  var closedStack = [];
  var registry = {};
  var z = 10;
  var openCount = 0;

  var savedDesk = null;
  var savedSkin = null;
  try {
    savedDesk = localStorage.getItem('gambita-desk');
    savedSkin = localStorage.getItem('gambita-skin');
  } catch (e) { savedDesk = null; savedSkin = null; }
  /* La skin inicial la decide mobile-skins.js según el tamaño de pantalla
     (móvil u escritorio) y el parámetro ?skin=. */
  if (window.GAMBA) savedSkin = GAMBA.initialSkin();
  if (savedSkin) {
    Array.prototype.slice.call(document.body.classList).forEach(function (c) {
      if (c.indexOf('skin-') === 0) document.body.classList.remove(c);
    });
    document.body.classList.add('skin-' + savedSkin);
  }
  if (savedDesk) document.body.style.setProperty('--desk', savedDesk);

  var APPS = {
    vigia: { title: 'VIGÍA', iframe: '/vigia/' },
    servicios: { title: 'Servicios de desarrollo', src: '/servicios/' },
    privacidad: { title: 'Política de privacidad', src: '/privacidad/' },
    acerca: {
      title: 'Acerca de gambita.net',
      html: '<h2>gambita.net</h2>' +
        '<p>Escritorio personal con proyectos y servicios de desarrollo web y móvil.</p>' +
        '<p>Contacto: <a href="mailto:info@gambita.net">info@gambita.net</a></p>'
    }
  };

  /* Etiqueta del botón de menú según el sistema, como en el original. */
  var SKIN_MENU = {
    haiku: 'Haiku',
    amiga: 'Workbench',
    reactos: 'Inicio',
    debian: 'Debian',
    redhat: 'K',
    nextstep: 'Workspace',
    commodore: 'C64',
    tui: 'gambita',
    utouch: 'Ubuntu Touch',
    flipper: 'FLIPPER',
    gameboy: 'GAME BOY',
    psp: 'PSP',
    blackberry: 'BlackBerry',
    webos: 'webOS',
    wp7: 'Inicio',
    nds: 'Nintendo DS'
  };
  var PANEL_SKINS = ['haiku', 'reactos', 'debian', 'redhat'];

  var COLORS = [
    { name: 'Azul', value: '#336699' },
    { name: 'Verde', value: '#2E5E4E' },
    { name: 'Violeta', value: '#5E3A6B' },
    { name: 'Gris', value: '#4A4A4A' },
    { name: 'Negro', value: '#1E1E1E' }
  ];

  function titleOf(w) {
    var t = w.querySelector('.tab-title');
    return t ? t.textContent.trim() : 'Ventana';
  }

  function focusWin(w) {
    z += 1;
    w.style.zIndex = z;
    wins.forEach(function (x) { x.classList.toggle('active', x === w); });
  }

  function setOffset(w, x, y) {
    w.dataset.x = x;
    w.dataset.y = y;
    w.style.transform = 'translate(' + x + 'px, ' + y + 'px)';
  }

  function refreshReopen() {
    if (!reopen) return;
    reopen.hidden = closedStack.length === 0;
    reopen.textContent = closedStack.length > 1
      ? 'Reabrir ventana (' + closedStack.length + ')'
      : 'Reabrir ventana';
  }

  function minimize(w) {
    if (w.classList.contains('minimized') || w.classList.contains('closed')) return;
    w.classList.remove('maximized');
    w.classList.add('minimized');
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = titleOf(w);
    b.addEventListener('click', function () { showWin(w); });
    w._taskButton = b;
    if (taskbar) taskbar.appendChild(b);
    w.classList.remove('active');
  }

  function unminimize(w) {
    w.classList.remove('minimized');
    if (w._taskButton) { w._taskButton.remove(); w._taskButton = null; }
  }

  function showWin(w) {
    if (w.classList.contains('closed')) {
      w.classList.remove('closed');
      var i = closedStack.indexOf(w);
      if (i >= 0) closedStack.splice(i, 1);
      refreshReopen();
    }
    unminimize(w);
    focusWin(w);
    /* En móvil la ventana flotante se ancla arriba: vuelve al inicio. */
    if (window.innerWidth <= 760 && w.classList.contains('floating')) desk.scrollTop = 0;
  }

  function toggleMax(w) {
    var on = !w.classList.contains('maximized');
    if (on) {
      /* Las ventanas flotantes llevan left/top en línea: al maximizar se
         quitan para ocupar la pantalla, y al restaurar se recuperan. */
      w._posLeft = w.style.left;
      w._posTop = w.style.top;
      w.style.left = '';
      w.style.top = '';
    } else {
      if (w._posLeft) w.style.left = w._posLeft;
      if (w._posTop) w.style.top = w._posTop;
    }
    w.classList.toggle('maximized', on);
    var zoom = w.querySelector('.win-btn.zoom');
    if (zoom) zoom.setAttribute('aria-label', on ? 'Restaurar' : 'Maximizar');
    focusWin(w);
  }

  function close(w) {
    w.classList.remove('maximized', 'active');
    w.classList.add('closed');
    if (w._taskButton) { w._taskButton.remove(); w._taskButton = null; }
    w.classList.remove('minimized');
    closedStack.push(w);
    refreshReopen();
  }

  function reopenLast() {
    var w = closedStack[closedStack.length - 1];
    if (w) showWin(w);
  }

  function minimizeAll() {
    wins.forEach(function (w) {
      if (!w.classList.contains('closed')) minimize(w);
    });
  }

  function restoreAll() {
    wins.forEach(function (w) {
      if (w.classList.contains('minimized')) unminimize(w);
    });
    closedStack.slice().forEach(function (w) { showWin(w); });
  }

  var winMenu = null;

  function ensureWinMenu() {
    if (winMenu) return winMenu;
    winMenu = document.createElement('div');
    winMenu.className = 'winmenu';
    winMenu.setAttribute('role', 'menu');
    winMenu.hidden = true;
    document.body.appendChild(winMenu);
    document.addEventListener('pointerdown', function (e) {
      if (!winMenu.hidden && !winMenu.contains(e.target) &&
          !e.target.closest('.menubar button')) {
        closeWinMenu();
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeWinMenu();
    });
    window.addEventListener('resize', closeWinMenu);
    return winMenu;
  }

  function closeWinMenu() {
    if (!winMenu) return;
    winMenu.hidden = true;
    Array.prototype.forEach.call(document.querySelectorAll('.menubar button[aria-expanded="true"]'),
      function (b) { b.setAttribute('aria-expanded', 'false'); });
  }

  function openWinMenu(button, items, w) {
    var menu = ensureWinMenu();
    menu.innerHTML = '';
    items.forEach(function (item) {
      if (item.sep) {
        var hr = document.createElement('hr');
        menu.appendChild(hr);
        return;
      }
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'menuitem');
      b.textContent = item.label;
      if (item.disabled) b.disabled = true;
      b.addEventListener('click', function () {
        closeWinMenu();
        if (item.run) item.run(w);
      });
      menu.appendChild(b);
    });
    menu.hidden = false;
    var r = button.getBoundingClientRect();
    var mr = menu.getBoundingClientRect();
    var left = Math.min(r.left, window.innerWidth - mr.width - 8);
    var top = r.bottom + 1;
    if (top + mr.height > window.innerHeight - 8) top = Math.max(8, r.top - mr.height - 1);
    menu.style.left = Math.max(8, left) + 'px';
    menu.style.top = top + 'px';
    button.setAttribute('aria-expanded', 'true');
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text);
    } else {
      var t = document.createElement('textarea');
      t.value = text;
      document.body.appendChild(t);
      t.select();
      try { document.execCommand('copy'); } catch (e) {}
      t.remove();
    }
  }

  function selectWindowText(w) {
    var body = w.querySelector('.win-body');
    if (!body) return;
    var range = document.createRange();
    range.selectNodeContents(body);
    var sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  }

  function menusForWindow(w) {
    return [
      {
        label: 'Archivo',
        items: [
          { label: 'Abrir VIGÍA', run: function () { openApp('vigia'); } },
          { label: 'Abrir Servicios', run: function () { openApp('servicios'); } },
          { label: 'Abrir Privacidad', run: function () { openApp('privacidad'); } },
          { sep: true },
          { label: 'Cerrar ventana', run: function (win) { close(win); } }
        ]
      },
      {
        label: 'Editar',
        items: [
          { label: 'Copiar correo', run: function () { copyText('info@gambita.net'); } },
          { label: 'Seleccionar todo', run: function (win) { selectWindowText(win); } }
        ]
      },
      {
        label: 'Ver',
        items: [
          { label: w.classList.contains('maximized') ? 'Restaurar' : 'Maximizar', run: function (win) { toggleMax(win); } },
          { label: 'Minimizar', run: function (win) { minimize(win); } },
          { sep: true },
          { label: 'Recargar escritorio', run: function () { location.reload(); } }
        ]
      },
      {
        label: 'Ayuda',
        items: [
          { label: 'Acerca de gambita.net', run: function () { openApp('acerca'); } },
          { label: 'Política de privacidad', run: function () { openApp('privacidad'); } }
        ]
      }
    ];
  }

  function buildMenuBar(w) {
    if (w.querySelector('.menubar')) return;
    var bar = document.createElement('div');
    bar.className = 'menubar';
    bar.setAttribute('role', 'menubar');
    menusForWindow(w).forEach(function (menu) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'menuitem');
      b.setAttribute('aria-haspopup', 'true');
      b.setAttribute('aria-expanded', 'false');
      b.innerHTML = '<u>' + menu.label.charAt(0) + '</u>' + menu.label.slice(1);
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        if (!winMenu || winMenu.hidden) {
          openWinMenu(b, menu.items, w);
        } else if (b.getAttribute('aria-expanded') === 'true') {
          closeWinMenu();
        } else {
          openWinMenu(b, menu.items, w);
        }
      });
      b.addEventListener('pointerenter', function () {
        if (winMenu && !winMenu.hidden) openWinMenu(b, menu.items, w);
      });
      bar.appendChild(b);
    });
    var body = w.querySelector('.win-body');
    w.insertBefore(bar, body);
  }

  function bindWindow(w) {
    buildMenuBar(w);
    if (w._bound) return;
    w._bound = true;
    if (!w.dataset.x) setOffset(w, 0, 0);

    var closeBtn = w.querySelector('.win-btn.close');
    var minBtn = w.querySelector('.win-btn.min');
    var zoomBtn = w.querySelector('.win-btn.zoom');
    if (closeBtn) closeBtn.addEventListener('click', function (e) { e.stopPropagation(); close(w); });
    if (minBtn) minBtn.addEventListener('click', function (e) { e.stopPropagation(); minimize(w); });
    if (zoomBtn) zoomBtn.addEventListener('click', function (e) { e.stopPropagation(); toggleMax(w); });

    w.addEventListener('pointerdown', function () { focusWin(w); });

    var tab = w.querySelector('.tab');
    if (!tab) return;
    var drag = null;

    tab.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 || e.target.closest('.win-btn')) return;
      if (w.classList.contains('maximized')) return;
      drag = {
        id: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        x: Number(w.dataset.x) || 0,
        y: Number(w.dataset.y) || 0
      };
      tab.classList.add('dragging');
      tab.setPointerCapture(e.pointerId);
      focusWin(w);
    });

    tab.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.startX;
      var dy = e.clientY - drag.startY;
      var rect = desk.getBoundingClientRect();
      setOffset(w, drag.x + dx, Math.max(-rect.top + 30, drag.y + dy));
    });

    var end = function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      drag = null;
      tab.classList.remove('dragging');
    };
    tab.addEventListener('pointerup', end);
    tab.addEventListener('pointercancel', end);
  }

  function scrollToAnchor(w, anchor) {
    if (!anchor) return;
    var el = w.querySelector('#win-' + anchor);
    if (el) el.scrollIntoView({ block: 'start' });
  }

  function buildWindow(key, def) {
    var w = document.createElement('section');
    w.className = 'window floating';
    w.setAttribute('aria-label', def.title);

    var offset = (openCount % 6) * 28;
    openCount += 1;
    w.style.top = (40 + offset) + 'px';
    w.style.left = (180 + offset) + 'px';

    var tab = document.createElement('div');
    tab.className = 'tab';
    tab.innerHTML =
      '<button class="win-btn close" type="button" aria-label="Cerrar"></button>' +
      '<h2 class="tab-title"></h2>' +
      '<button class="win-btn min" type="button" aria-label="Minimizar"></button>' +
      '<button class="win-btn zoom" type="button" aria-label="Maximizar"></button>';
    tab.querySelector('.tab-title').textContent = def.title;

    var body = document.createElement('div');
    body.className = 'win-body';

    w.appendChild(tab);
    w.appendChild(body);
    desk.appendChild(w);
    wins.push(w);
    bindWindow(w);
    focusWin(w);

    if (def.iframe) {
      var frame = document.createElement('iframe');
      frame.src = def.iframe;
      frame.title = def.title;
      body.appendChild(frame);
    } else if (def.html) {
      body.innerHTML = def.html;
    } else if (def.src) {
      body.innerHTML = '<p>Cargando…</p>';
      fetch(def.src, { credentials: 'same-origin' })
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.text();
        })
        .then(function (html) {
          var doc = new DOMParser().parseFromString(html, 'text/html');
          var src = doc.querySelector('.win-body');
          if (!src) throw new Error('sin contenido');
          body.className = src.className;
          body.innerHTML = src.innerHTML;
          body.querySelectorAll('[id]').forEach(function (el) { el.id = 'win-' + el.id; });
          scrollToAnchor(w, w._anchor);
        })
        .catch(function () {
          body.innerHTML = '<p>No se pudo cargar. <a href="' + def.src + '">Abrir la página</a></p>';
        });
    }

    return w;
  }

  function openApp(key, anchor) {
    if (key === 'contacto') {
      var c = document.getElementById('contacto');
      if (c) showWin(c);
      return;
    }
    var def = APPS[key];
    if (!def) return;
    var w = registry[key];
    if (w) {
      showWin(w);
      if (anchor) { w._anchor = anchor; scrollToAnchor(w, anchor); }
      return;
    }
    w = buildWindow(key, def);
    registry[key] = w;
    if (anchor) w._anchor = anchor;
  }

  wins.forEach(bindWindow);
  if (wins.length) focusWin(wins[0]);
  if (reopen) reopen.addEventListener('click', reopenLast);
  refreshReopen();

  /* El panel inferior de cada sistema aloja la barra de tareas y el reloj. */
  var menuBtn = document.querySelector('.deskbar .menu-btn');
  var statusbar = document.querySelector('.statusbar');
  var deskbar = document.querySelector('.deskbar');
  var skinNow = '';

  function applySkinChrome() {
    var m = document.body.className.match(/skin-([a-z0-9]+)/);
    var skin = m ? m[1] : 'haiku';
    if (skin === skinNow) return;
    skinNow = skin;
    if (menuBtn) menuBtn.textContent = SKIN_MENU[skin] || 'gambita';
    if (!taskbar) return;
    var inPanel = PANEL_SKINS.indexOf(skin) >= 0;
    if (inPanel && deskbar) {
      if (taskbar.parentNode !== deskbar) deskbar.appendChild(taskbar);
    } else if (statusbar) {
      if (taskbar.parentNode !== statusbar) statusbar.insertBefore(taskbar, statusbar.firstChild);
    }
  }

  if (window.MutationObserver) {
    new MutationObserver(applySkinChrome).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }
  applySkinChrome();

  /* Al pasar a móvil, quita los desplazamientos de arrastre para que
     ninguna ventana quede fuera de la pantalla. */
  function fitViewport() {
    if (window.innerWidth > 760) return;
    wins.forEach(function (w) {
      if (w.dataset.x || w.dataset.y || w.style.transform) {
        w.dataset.x = 0;
        w.dataset.y = 0;
        w.style.transform = '';
      }
    });
  }
  window.addEventListener('resize', fitViewport);
  fitViewport();

  /* Formulario de contacto: no sale de tu equipo, abre el cliente de correo. */
  var contactForm = document.getElementById('contact-form');
  if (contactForm) {
    var cfStatus = document.getElementById('cf-status');
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!contactForm.checkValidity()) { contactForm.reportValidity(); return; }
      var nombre = contactForm.elements.nombre.value.trim();
      var correo = contactForm.elements.correo.value.trim();
      var asunto = contactForm.elements.asunto.value.trim();
      var mensaje = contactForm.elements.mensaje.value.trim();
      var subject = asunto || 'Contacto desde gambita.net';
      var body = 'Nombre: ' + nombre + '\n' +
        'Correo: ' + correo + '\n\n' +
        mensaje + '\n';
      var url = 'mailto:info@gambita.net?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);
      if (cfStatus) {
        cfStatus.textContent = 'Se ha abierto tu cliente de correo con el mensaje preparado. Si no se abre, escribe a info@gambita.net.';
      }
      window.location.href = url;
    });
  }

  var openParam = null;
  try { openParam = new URLSearchParams(location.search).get('open'); } catch (e) { openParam = null; }
  if (openParam) {
    openApp(openParam);
    try { history.replaceState(null, '', location.pathname); } catch (e) { /* ignore */ }
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-open]');
    if (!a) return;
    e.preventDefault();
    openApp(a.getAttribute('data-open'), a.getAttribute('data-anchor'));
  });

  var menu = document.createElement('div');
  menu.className = 'ctxmenu';
  menu.setAttribute('role', 'menu');
  menu.hidden = true;
  document.body.appendChild(menu);

  function setDesk(value) {
    document.body.style.setProperty('--desk', value);
    try { localStorage.setItem('gambita-desk', value); } catch (e) { /* sin almacenamiento */ }
  }

  function menuItems() {
    var items = [
      { label: 'Abrir VIGÍA', run: function () { openApp('vigia'); } },
      { label: 'Abrir Servicios', run: function () { openApp('servicios'); } },
      { label: 'Abrir Política de privacidad', run: function () { openApp('privacidad'); } },
      { label: 'Acerca de gambita.net', run: function () { openApp('acerca'); } },
      { sep: true },
      { label: 'Abrir Contacto', run: function () {
          var c = document.getElementById('contacto');
          if (c) showWin(c);
        } },
      { label: 'Reabrir última ventana', disabled: closedStack.length === 0, run: reopenLast },
      { sep: true },
      { label: 'Minimizar todas', run: minimizeAll },
      { label: 'Mostrar todas', run: restoreAll },
      { sep: true },
      { label: 'Color de escritorio', swatches: COLORS },
      { sep: true },
      { label: 'Apagar sistema…', run: function () {
          if (document.getElementById('boot')) document.dispatchEvent(new Event('gambita:reboot-off'));
          else location.href = '/?reboot=1';
        } },
      { label: 'Reboot system', run: function () {
          if (document.getElementById('boot')) document.dispatchEvent(new Event('gambita:reboot'));
          else if (document.getElementById('grub')) document.dispatchEvent(new Event('gambita:grub'));
          else location.href = '/?reboot=1';
        } },
      { sep: true },
      { label: 'Actualizar', run: function () { location.reload(); } }
    ];
    return items;
  }

  function buildMenu(x, y) {
    menu.innerHTML = '';
    menuItems().forEach(function (item) {
      if (item.sep) {
        var hr = document.createElement('hr');
        hr.setAttribute('role', 'separator');
        menu.appendChild(hr);
        return;
      }
      if (item.swatches) {
        var row = document.createElement('div');
        row.className = 'swatches';
        row.setAttribute('role', 'group');
        row.setAttribute('aria-label', item.label);
        var current = getComputedStyle(document.body).getPropertyValue('--desk').trim().toLowerCase();
        item.swatches.forEach(function (c) {
          var s = document.createElement('button');
          s.type = 'button';
          s.className = 'swatch';
          s.style.background = c.value;
          s.setAttribute('aria-label', c.name);
          s.title = c.name;
          if (current === c.value.toLowerCase()) s.setAttribute('aria-checked', 'true');
          s.addEventListener('click', function () { setDesk(c.value); hideMenu(); });
          row.appendChild(s);
        });
        menu.appendChild(row);
        return;
      }
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'menuitem');
      b.textContent = item.label;
      if (item.disabled) { b.disabled = true; }
      b.addEventListener('click', function () {
        hideMenu();
        item.run();
      });
      menu.appendChild(b);
    });

    menu.hidden = false;
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var rect = menu.getBoundingClientRect();
    menu.style.left = Math.min(x, vw - rect.width - 6) + 'px';
    menu.style.top = Math.min(y, vh - rect.height - 6) + 'px';
    var first = menu.querySelector('button[role="menuitem"]:not([disabled]), .swatch');
    if (first) first.focus();
  }

  function hideMenu() {
    menu.hidden = true;
  }

  desk.addEventListener('contextmenu', function (e) {
    if (e.target.closest('.window')) return;
    e.preventDefault();
    buildMenu(e.clientX, e.clientY);
  });

  document.addEventListener('pointerdown', function (e) {
    if (!menu.hidden && !menu.contains(e.target)) hideMenu();
  });
  window.addEventListener('resize', hideMenu);
  window.addEventListener('scroll', hideMenu, { passive: true });

  menu.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { hideMenu(); return; }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    var items = Array.prototype.slice.call(menu.querySelectorAll('button[role="menuitem"]:not([disabled]), .swatch'));
    if (!items.length) return;
    var idx = items.indexOf(document.activeElement);
    var next = e.key === 'ArrowDown' ? (idx + 1) % items.length : (idx - 1 + items.length) % items.length;
    items[next].focus();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') hideMenu();
  });
})();
