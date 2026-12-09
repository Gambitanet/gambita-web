(function () {
  var btn = document.querySelector('.deskbar .menu-btn');
  var bootEl = document.getElementById('boot');
  if (!btn || !bootEl) return;

  var menu = document.createElement('div');
  menu.className = 'sysmenu';
  menu.setAttribute('role', 'menu');
  menu.hidden = true;
  document.body.appendChild(menu);

  function currentSkin() {
    var m = document.body.className.match(/skin-([a-z0-9]+)/);
    return m ? m[1] : 'haiku';
  }

  function openApp(key) {
    if (key === 'contacto') {
      var c = document.getElementById('contacto');
      if (c) { c.classList.remove('closed', 'minimized'); c.classList.add('active'); }
      return;
    }
    var a = document.createElement('a');
    a.setAttribute('data-open', key);
    a.hidden = true;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  var MENUS = {
    haiku: {
      title: 'Haiku',
      items: [
        { label: 'Acerca de Haiku', open: 'acerca' },
        { label: 'Aplicaciones', open: 'vigia' },
        { label: 'Preferencias', open: 'servicios' },
        { label: 'Documentación', open: 'privacidad' },
        { sep: true },
        { label: 'Reiniciar sistema…', action: 'reboot' },
        { label: 'Apagar sistema…', action: 'shutdown' }
      ]
    },
    amiga: {
      title: 'Workbench',
      items: [
        { label: 'About Workbench…', open: 'acerca' },
        { label: 'Execute Command…', open: 'servicios' },
        { label: 'Open VIGÍA', open: 'vigia' },
        { label: 'Show Privacy', open: 'privacidad' },
        { sep: true },
        { label: 'Reboot', action: 'reboot' },
        { label: 'Shutdown', action: 'shutdown' }
      ]
    },
    reactos: {
      title: 'Inicio',
      items: [
        { label: 'Programas ▸ VIGÍA', open: 'vigia' },
        { label: 'Documentos ▸ Servicios', open: 'servicios' },
        { label: 'Configuración ▸ Privacidad', open: 'privacidad' },
        { label: 'Acerca de ReactOS…', open: 'acerca' },
        { sep: true },
        { label: 'Reiniciar…', action: 'reboot' },
        { label: 'Apagar el equipo…', action: 'shutdown' }
      ]
    },
    debian: {
      title: 'Menú principal',
      items: [
        { label: 'Programas ▸ VIGÍA', open: 'vigia' },
        { label: 'Programas ▸ Servicios', open: 'servicios' },
        { label: 'Configuración ▸ Preferencias', open: 'acerca' },
        { label: 'Ayuda ▸ Privacidad', open: 'privacidad' },
        { sep: true },
        { label: 'Cerrar sesión…', action: 'reboot' },
        { label: 'Apagar el equipo…', action: 'shutdown' }
      ]
    },
    redhat: {
      title: 'K',
      items: [
        { label: 'Aplicaciones ▸ VIGÍA', open: 'vigia' },
        { label: 'Aplicaciones ▸ Servicios', open: 'servicios' },
        { label: 'Centro de control', open: 'acerca' },
        { label: 'Privacidad', open: 'privacidad' },
        { sep: true },
        { label: 'Cerrar la sesión', action: 'reboot' },
        { label: 'Reiniciar el equipo', action: 'reboot' },
        { label: 'Apagar el equipo', action: 'shutdown' }
      ]
    },
    nextstep: {
      title: 'Workspace',
      items: [
        { label: 'Info…', open: 'acerca' },
        { label: 'Open VIGÍA', open: 'vigia' },
        { label: 'Services', open: 'servicios' },
        { label: 'Privacy', open: 'privacidad' },
        { sep: true },
        { label: 'Log Out', action: 'reboot' },
        { label: 'Power Off…', action: 'shutdown' }
      ]
    },
    commodore: {
      title: 'C64',
      items: [
        { label: 'LOAD "VIGÍA"', open: 'vigia' },
        { label: 'LOAD "SERVICIOS"', open: 'servicios' },
        { label: 'LOAD "PRIVACIDAD"', open: 'privacidad' },
        { label: 'ABOUT', open: 'acerca' },
        { sep: true },
        { label: 'RESET', action: 'reboot' },
        { label: 'POWER OFF', action: 'shutdown' }
      ]
    },
    tui: {
      title: 'Debian (recuperación)',
      items: [
        { label: '[1] VIGÍA', open: 'vigia' },
        { label: '[2] Servicios', open: 'servicios' },
        { label: '[3] Privacidad', open: 'privacidad' },
        { label: '[4] Acerca de gambita.net', open: 'acerca' },
        { sep: true },
        { label: '[R] Reiniciar', action: 'reboot' },
        { label: '[P] Apagar', action: 'shutdown' }
      ]
    },
    utouch: {
      title: 'Ubuntu Touch',
      items: [
        { label: 'Aplicaciones ▸ VIGÍA', open: 'vigia' },
        { label: 'Aplicaciones ▸ Servicios', open: 'servicios' },
        { label: 'Ajustes ▸ Privacidad', open: 'privacidad' },
        { label: 'Acerca de este dispositivo', open: 'acerca' },
        { sep: true },
        { label: 'Reiniciar…', action: 'reboot' },
        { label: 'Apagar…', action: 'shutdown' }
      ]
    },
    flipper: {
      title: 'Flipper Zero',
      items: [
        { label: 'Applications ▸ VIGÍA', open: 'vigia' },
        { label: 'Tools ▸ Servicios', open: 'servicios' },
        { label: 'Privacy ▸ Privacidad', open: 'privacidad' },
        { label: 'About Flipper', open: 'acerca' },
        { sep: true },
        { label: 'Reboot', action: 'reboot' },
        { label: 'Power off', action: 'shutdown' }
      ]
    },
    gameboy: {
      title: 'GAME BOY',
      items: [
        { label: 'GAME PAK ▸ VIGÍA', open: 'vigia' },
        { label: 'SERVICIOS', open: 'servicios' },
        { label: 'PRIVACIDAD', open: 'privacidad' },
        { label: 'ABOUT', open: 'acerca' },
        { sep: true },
        { label: 'RESET', action: 'reboot' },
        { label: 'POWER OFF', action: 'shutdown' }
      ]
    },
    psp: {
      title: 'PSP',
      items: [
        { label: 'Juego ▸ VIGÍA', open: 'vigia' },
        { label: 'Red ▸ Servicios', open: 'servicios' },
        { label: 'Ajustes ▸ Privacidad', open: 'privacidad' },
        { label: 'Acerca de la PSP', open: 'acerca' },
        { sep: true },
        { label: 'Reiniciar', action: 'reboot' },
        { label: 'Apagar', action: 'shutdown' }
      ]
    },
    blackberry: {
      title: 'BlackBerry',
      items: [
        { label: 'Mensajes ▸ VIGÍA', open: 'vigia' },
        { label: 'Navegador ▸ Servicios', open: 'servicios' },
        { label: 'Opciones ▸ Privacidad', open: 'privacidad' },
        { label: 'Acerca de BlackBerry', open: 'acerca' },
        { sep: true },
        { label: 'Reiniciar', action: 'reboot' },
        { label: 'Apagar', action: 'shutdown' }
      ]
    },
    webos: {
      title: 'webOS',
      items: [
        { label: 'VIGÍA', open: 'vigia' },
        { label: 'Servicios', open: 'servicios' },
        { label: 'Privacidad', open: 'privacidad' },
        { label: 'Acerca de webOS', open: 'acerca' },
        { sep: true },
        { label: 'Reiniciar…', action: 'reboot' },
        { label: 'Apagar…', action: 'shutdown' }
      ]
    },
    wp7: {
      title: 'inicio',
      items: [
        { label: 'vigía', open: 'vigia' },
        { label: 'servicios', open: 'servicios' },
        { label: 'privacidad', open: 'privacidad' },
        { label: 'acerca de gambita.net', open: 'acerca' },
        { sep: true },
        { label: 'reiniciar', action: 'reboot' },
        { label: 'apagar', action: 'shutdown' }
      ]
    },
    nds: {
      title: 'Nintendo DS',
      items: [
        { label: 'VIGÍA', open: 'vigia' },
        { label: 'SERVICIOS', open: 'servicios' },
        { label: 'PRIVACIDAD', open: 'privacidad' },
        { label: 'ACERCA DE', open: 'acerca' },
        { sep: true },
        { label: 'REINICIAR', action: 'reboot' },
        { label: 'APAGAR', action: 'shutdown' }
      ]
    }
  };

  function hideMenu() { menu.hidden = true; }

  function buildMenu() {
    var s = currentSkin();
    var data = MENUS[s] || MENUS.haiku;
    menu.className = 'sysmenu sysmenu-' + s;
    menu.innerHTML = '';

    var head = document.createElement('div');
    head.className = 'sysmenu-title';
    head.textContent = data.title;
    menu.appendChild(head);

    data.items.forEach(function (item) {
      if (item.sep) {
        var hr = document.createElement('hr');
        menu.appendChild(hr);
        return;
      }
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'menuitem');
      b.textContent = item.label;
      b.addEventListener('click', function () {
        hideMenu();
        if (item.open) openApp(item.open);
        if (item.action === 'reboot') startBoot('reboot');
        if (item.action === 'shutdown') startBoot('shutdown');
      });
      menu.appendChild(b);
    });

    menu.hidden = false;
    var r = btn.getBoundingClientRect();
    var mr = menu.getBoundingClientRect();
    var left = Math.min(r.right - mr.width, window.innerWidth - mr.width - 8);
    var top = r.bottom + 2;
    if (top + mr.height > window.innerHeight - 8) top = Math.max(8, r.top - mr.height - 2);
    menu.style.left = Math.max(8, left) + 'px';
    menu.style.top = top + 'px';
  }

  btn.addEventListener('click', function (e) {
    e.preventDefault();
    e.stopPropagation();
    if (!menu.hidden) { hideMenu(); return; }
    buildMenu();
  });

  document.addEventListener('pointerdown', function (e) {
    if (!menu.hidden && !menu.contains(e.target) && e.target !== btn) hideMenu();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') hideMenu();
  });
  window.addEventListener('resize', hideMenu);

  /* ================= Secuencias de arranque / apagado ================= */

  var BOOT_HTML = {
    haiku: function () {
      return '<div class="boot-inner boot-center">' +
        '<div class="boot-logo">H<span>a</span>iku</div>' +
        '<div class="boot-sub">Welcome to Haiku</div>' +
        '<div class="boot-icons">' +
        '<span class="boot-icon lit"></span><span class="boot-icon"></span><span class="boot-icon"></span>' +
        '<span class="boot-icon"></span><span class="boot-icon"></span></div>' +
        '<div class="boot-bar"><div class="boot-bar-fill"></div></div>' +
        '</div>';
    },
    reactos: function () {
      return '<div class="boot-inner boot-center">' +
        '<div class="boot-logo"><span class="ro">React</span><span class="os">OS</span></div>' +
        '<div class="boot-sub">Starting ReactOS…</div>' +
        '<div class="boot-bar"><div class="boot-bar-fill"></div></div>' +
        '</div>';
    },
    amiga: function () {
      return '<div class="boot-inner boot-center">' +
        '<div class="boot-kick">' +
        '<div class="boot-logo">Amiga</div>' +
        '<div class="boot-sub">Kickstart 3.1</div>' +
        '<div class="boot-sub">AmigaOS 3.9 · Workbench</div>' +
        '<div class="boot-insert">Insert Workbench disk…</div>' +
        '</div></div>';
    },
    nextstep: function () {
      return '<div class="boot-inner boot-center">' +
        '<div class="boot-box">' +
        '<div class="boot-logo">NeXT</div>' +
        '<div class="boot-sub">NeXTSTEP 3.3</div>' +
        '<div class="boot-sub">Loading Workspace Manager…</div>' +
        '<div class="boot-bar"><div class="boot-bar-fill"></div></div>' +
        '</div></div>';
    },
    commodore: function () {
      return '<div class="boot-inner">' +
        '<p class="boot-line">    **** COMMODORE 64 BASIC V2 ****</p>' +
        '<p class="boot-line"> 64K RAM SYSTEM  38911 BASIC BYTES FREE</p>' +
        '<p class="boot-line">&nbsp;</p>' +
        '<p class="boot-line">READY.</p>' +
        '<p class="boot-line">LOAD "*",8,1</p>' +
        '</div>';
    },
    debian: function () { return '<div class="boot-inner" id="boot-lines"></div>'; },
    redhat: function () { return '<div class="boot-inner" id="boot-lines"></div>'; },
    tui: function () { return '<div class="boot-inner" id="boot-lines"></div>'; },
    utouch: function () {
      return '<div class="boot-inner boot-center">' +
        '<div class="utouch-logo"><i></i><i></i><i></i><i></i></div>' +
        '<div class="boot-logo">Ubuntu Touch</div>' +
        '<div class="boot-sub">OTA-11 · armhf</div>' +
        '<div class="utouch-spinner"><i></i><i></i><i></i><i></i><i></i></div>' +
        '<div class="boot-bar"><div class="boot-bar-fill"></div></div>' +
        '</div>';
    },
    flipper: function () {
      return '<div class="boot-inner boot-center flboot">' +
        '<pre class="flipper-dolphin" aria-hidden="true">' +
        '       ▄▄▄▄▄▄\n' +
        '     ▄████████▄\n' +
        '   ▄████████████▄\n' +
        '  ████████████████▄\n' +
        ' ███████████████████\n' +
        '  ▀█████████████████▄\n' +
        '    ▀████████████████▄\n' +
        '      ▀▀██████████████▄\n' +
        '          ▀▀███████████\n' +
        '              ▀▀▀████▀' +
        '</pre>' +
        '<div class="boot-logo">FLIPPER ZERO</div>' +
        '<div class="boot-sub">Dolphin 0.99.1</div>' +
        '<div class="flipper-bar"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>' +
        '</div>';
    },
    gameboy: function () {
      return '<div class="boot-inner boot-center gbboot">' +
        '<div class="gb-nintendo">Nintendo</div>' +
        '<div class="gb-logo">GAME BOY</div>' +
        '<div class="boot-sub">DOT MATRIX WITH STEREO SOUND</div>' +
        '<div class="boot-bar"><div class="boot-bar-fill"></div></div>' +
        '</div>';
    },
    psp: function () {
      return '<div class="boot-inner boot-center psboot">' +
        '<div class="psp-wave" aria-hidden="true"></div>' +
        '<div class="psp-logo">PSP</div>' +
        '<div class="boot-sub">Sony Computer Entertainment</div>' +
        '<div class="boot-bar"><div class="boot-bar-fill"></div></div>' +
        '</div>';
    },
    blackberry: function () {
      return '<div class="boot-inner boot-center bbboot">' +
        '<div class="bb-logo" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>' +
        '<div class="boot-logo">BlackBerry</div>' +
        '<div class="boot-sub">OS 7.1 · Bold 9900</div>' +
        '<div class="boot-bar"><div class="boot-bar-fill"></div></div>' +
        '</div>';
    },
    webos: function () {
      return '<div class="boot-inner boot-center woboot">' +
        '<div class="boot-logo">Palm</div>' +
        '<div class="boot-sub">webOS 2.1</div>' +
        '<div class="wo-dots"><i></i><i></i><i></i></div>' +
        '</div>';
    },
    wp7: function () {
      return '<div class="boot-inner boot-center wpboot">' +
        '<div class="wp-tiles" aria-hidden="true"><i></i><i></i><i></i><i></i></div>' +
        '<div class="boot-sub">Windows Phone</div>' +
        '<div class="boot-bar"><div class="boot-bar-fill"></div></div>' +
        '</div>';
    },
    nds: function () {
      return '<div class="boot-inner boot-center ndboot">' +
        '<div class="boot-logo">Nintendo DS</div>' +
        '<div class="boot-sub">NTR-001</div>' +
        '<div class="boot-sub">Health and Safety Information</div>' +
        '<div class="boot-bar"><div class="boot-bar-fill"></div></div>' +
        '</div>';
    }
  };

  var DEBIAN_BOOT = [
    'Debian GNU/Linux 3.0 (woody)  localhost tty1',
    '',
    'BIOS-provided physical RAM map:',
    '  BIOS-e820: 0000000000000000 - 000000000009fc00 (usable)',
    '  BIOS-e820: 0000000000100000 - 0000000007ff0000 (usable)',
    '',
    'Memory: 128MB = 128MB total',
    'Calibrating delay loop... 998.44 BogoMIPS',
    'CPU: Intel Pentium II (Deschutes) stepping 02',
    'Checking 386/387 coupling... OK',
    '',
    'Starting system logger: syslogd',
    'Starting kernel log daemon: klogd',
    'Starting internet superserver: inetd',
    'Starting X font server: xfs',
    'Starting GNOME display manager: gdm',
    '',
    'Debian GNU/Linux 3.0 localhost tty1',
    'localhost login: '
  ];

  var REDHAT_BOOT = [
    'Red Hat Linux release 7.3 (Valhalla)',
    'Kernel 2.4.18-3 on an i686',
    '',
    'Memory: 128MB',
    'Calibrating delay loop... 1196.03 BogoMIPS',
    'CPU: Intel Pentium III (Coppermine) stepping 06',
    'Checking 386/387 coupling... OK',
    '',
    'Mounting proc filesystem:  [  OK  ]',
    'Setting hostname localhost.localdomain:  [  OK  ]',
    'Checking root filesystem:  [  OK  ]',
    'Remounting root filesystem in read-write mode:  [  OK  ]',
    'Enabling swap space:  [  OK  ]',
    'Starting keytable:  [  OK  ]',
    'Starting xfs:  [  OK  ]',
    'Starting gdm:  [  OK  ]',
    '',
    'Red Hat Linux release 7.3 (Valhalla)',
    'Kernel 2.4.18-3 on an i686',
    'localhost login: '
  ];

  var TUI_LINES = [
    'Debian GNU/Linux 3.0 (woody)  gambita tty1',
    '',
    'BIOS-provided physical RAM map:',
    '  BIOS-e820: 0000000000000000 - 000000000009fc00 (usable)',
    '  BIOS-e820: 0000000000100000 - 0000000007ff0000 (usable)',
    '',
    'Memory: 128MB = 128MB total',
    'Calibrating delay loop... 998.44 BogoMIPS',
    '',
    'Starting system logger: syslogd',
    'Starting kernel log daemon: klogd',
    'Starting internet superserver: inetd',
    'Starting periodic command scheduler: cron',
    'Starting OpenBSD Secure Shell server: sshd',
    'Starting network interfaces: eth0',
    '',
    'gambita login: '
  ];

  var TEXT_BOOT = { debian: DEBIAN_BOOT, redhat: REDHAT_BOOT, tui: TUI_LINES };

  function revealLines(container, lines, delay, done) {
    var i = 0;
    var timer = setInterval(function () {
      if (i >= lines.length) {
        clearInterval(timer);
        if (done) done();
        return;
      }
      var p = document.createElement('p');
      p.className = 'boot-line';
      p.textContent = lines[i] || '\u00a0';
      container.appendChild(p);
      i += 1;
    }, delay);
  }

  function progress(done, ms) {
    var fill = bootEl.querySelector('.boot-bar-fill');
    var icons = bootEl.querySelectorAll('.boot-icon');
    var started = Date.now();
    var total = ms || 2400;
    var timer = setInterval(function () {
      var t = Math.min(1, (Date.now() - started) / total);
      if (fill) fill.style.width = Math.round(t * 100) + '%';
      if (icons.length) {
        var lit = Math.floor(t * icons.length) + 1;
        Array.prototype.forEach.call(icons, function (ic, idx) { ic.classList.toggle('lit', idx < lit); });
      }
      if (t >= 1) { clearInterval(timer); if (done) done(); }
    }, 60);
  }

  function bootSequence(skin, done) {
    document.body.classList.add('booting');
    bootEl.hidden = false;
    bootEl.classList.remove('leaving');
    bootEl.className = 'boot boot-' + skin;
    bootEl.innerHTML = (BOOT_HTML[skin] || BOOT_HTML.haiku)();

    if (TEXT_BOOT[skin]) {
      bootEl.className = 'boot boot-tui boot-' + skin;
      var container = bootEl.querySelector('#boot-lines');
      revealLines(container, TEXT_BOOT[skin], 70, function () {
        setTimeout(done, 550);
      });
    } else if (skin === 'commodore') {
      bootEl.className = 'boot boot-commodore';
      setTimeout(done, 2400);
    } else {
      progress(done, skin === 'haiku' ? 2600 : 2200);
    }
  }

  var SHUTDOWN_LINES = {
    haiku: [
      'Saving settings…',
      'Stopping application server…',
      'Unmounting file systems…',
      'Syncing disks…',
      '',
      'System halted.'
    ],
    amiga: [
      'Workbench: closing windows…',
      'Flushing disk cache…',
      '',
      'System halted. You may now power off.'
    ],
    reactos: [
      'Saving your settings…',
      'Closing network connections…',
      'Flushing write cache…',
      '',
      'ReactOS is shutting down…'
    ],
    debian: [
      'Broadcast message from root (tty1)',
      '',
      'The system is going down for power off NOW!',
      '',
      'Stopping GNOME display manager: gdm.',
      'Stopping X font server: xfs.',
      'Stopping internet superserver: inetd.',
      'Saving random seed…',
      'Unmounting local file systems…',
      'Power down.'
    ],
    redhat: [
      'Broadcast message from root (tty1)',
      '',
      'The system is going down for power off NOW!',
      '',
      'Shutting down gdm:  [  OK  ]',
      'Shutting down xfs:  [  OK  ]',
      'Shutting down kernel logger:  [  OK  ]',
      'Shutting down system logger:  [  OK  ]',
      'Sending all processes the TERM signal…',
      'Unmounting file systems:  [  OK  ]',
      'Power down.'
    ],
    nextstep: [
      'Logging out…',
      'Stopping Workspace Manager…',
      'Syncing disks…',
      '',
      'System halted.'
    ],
    commodore: [
      'POWER OFF',
      '',
      'THE SYSTEM IS NOW OFF.',
      'PRESS ANY KEY TO POWER ON.'
    ],
    tui: [
      'Broadcast message from root (tty1)',
      '',
      'The system is going down for power off NOW!',
      '',
      'Stopping periodic command scheduler: cron.',
      'Stopping internet superserver: inetd.',
      'Stopping OpenBSD Secure Shell server: sshd.',
      'Saving random seed…',
      'Unmounting local file systems…',
      'Power down.'
    ],
    utouch: [
      'Stopping Ubuntu Touch session…',
      'Stopping Unity 8…',
      'Stopping Mir display server…',
      'Unmounting /userdata…',
      '',
      'Powering off.'
    ],
    flipper: [
      'Saving settings…',
      'Stopping Sub-GHz…',
      'Stopping NFC…',
      'Stopping IR…',
      '',
      'Goodbye.'
    ],
    gameboy: [
      'SAVING GAME PAK…',
      '',
      'POWER OFF',
      '',
      'THE SYSTEM IS NOW OFF.',
      'PRESS ANY KEY TO POWER ON.'
    ],
    psp: [
      'Saving saved data…',
      'Closing Memory Stick…',
      'Shutting down system software…',
      '',
      'The system will power off automatically.'
    ],
    blackberry: [
      'Saving messages…',
      'Closing BlackBerry services…',
      'Flushing file system…',
      '',
      'Device is powering off.'
    ],
    webos: [
      'Closing cards…',
      'Stopping Luna service…',
      'Unmounting media…',
      '',
      'Goodbye.'
    ],
    wp7: [
      'Saving your settings…',
      'Closing apps…',
      'Goodbye.',
      '',
      'Power off.'
    ],
    nds: [
      'Saving game data…',
      'Closing DS Download Play…',
      '',
      'Power off the system.'
    ]
  };

  function shutdownSequence(skin, done) {
    document.body.classList.add('booting');
    bootEl.hidden = false;
    bootEl.className = 'boot boot-tui boot-shutdown boot-shutdown-' + skin;
    bootEl.innerHTML = '<div class="boot-inner" id="boot-lines"></div>';
    var lines = SHUTDOWN_LINES[skin] || SHUTDOWN_LINES.haiku;
    var container = bootEl.querySelector('#boot-lines');
    revealLines(container, lines, 140, function () {
      setTimeout(done, 600);
    });
  }

  var POWER_OFF_TEXT = {
    utouch: 'Ya puedes apagar el dispositivo.',
    flipper: 'Ya puedes apagar el Flipper.',
    gameboy: 'Ya puedes apagar la consola.',
    psp: 'Ya puedes apagar el sistema.',
    blackberry: 'Ya puedes apagar el dispositivo.',
    webos: 'Ya puedes apagar el dispositivo.',
    wp7: 'Ya puedes apagar el teléfono.',
    nds: 'Ya puedes apagar la consola.'
  };

  function powerOffScreen() {
    bootEl.hidden = false;
    bootEl.className = 'boot boot-tui boot-off';
    var line = POWER_OFF_TEXT[currentSkin()] || 'It is now safe to turn off your computer.';
    bootEl.innerHTML = '<div class="boot-inner boot-center">' +
      '<p class="boot-line" style="font-size:18px;margin-bottom:18px">' + line + '</p>' +
      '<button type="button" class="boot-power" id="boot-power">Encender</button>' +
      '</div>';
    var b = document.getElementById('boot-power');
    if (b) b.addEventListener('click', function () { startBoot('reboot'); });
  }

  function hideBoot(after) {
    bootEl.classList.add('leaving');
    setTimeout(function () {
      bootEl.hidden = true;
      bootEl.classList.remove('leaving');
      bootEl.innerHTML = '';
      document.body.classList.remove('booting');
      bootEl.className = 'boot';
      if (after) after();
    }, 280);
  }

  function startBoot(mode) {
    var skin = currentSkin();
    if (mode === 'shutdown') {
      shutdownSequence(skin, function () {
        bootEl.classList.add('crt-off');
        setTimeout(function () {
          bootEl.classList.remove('crt-off');
          powerOffScreen();
        }, 560);
      });
      return;
    }
    /* Encender o reiniciar: POST de la BIOS y, después, GRUB. */
    if (document.getElementById('post')) {
      bootEl.hidden = true;
      bootEl.className = 'boot';
      bootEl.innerHTML = '';
      document.body.classList.remove('booting');
      document.dispatchEvent(new Event('gambita:post'));
      return;
    }
    bootSequence(skin, function () {
      hideBoot(function () { document.dispatchEvent(new Event('gambita:grub')); });
    });
  }

  /* Animación de entrada desde GRUB. */
  var entryBooting = false;
  function entryBoot(skin) {
    if (entryBooting) return;
    entryBooting = true;
    bootSequence(skin, function () {
      hideBoot(function () { entryBooting = false; });
    });
  }

  document.addEventListener('gambita:system-boot', function (e) {
    var skin = (e.detail && e.detail.skin) || currentSkin();
    entryBoot(skin);
  });

  document.addEventListener('gambita:reboot', function () { startBoot('reboot'); });
  document.addEventListener('gambita:reboot-off', function () { startBoot('shutdown'); });
})();
