(function () {
  var grub = document.getElementById('grub');
  if (!grub) return;

  var box = document.getElementById('grub-box');
  var foot = document.getElementById('grub-foot');
  var msg = null;

  /* Entradas de escritorio, con su versión y su línea de comandos de GRUB. */
  var DESKTOP_SYS = [
    {
      skin: 'haiku',
      label: 'Haiku R1/beta5 (hrev58000, x86_64)',
      cmds: [
        "insmod part_msdos",
        "insmod fat",
        "set root='(hd0,msdos1)'",
        "linux16 /boot/haiku_loader"
      ],
      adv: [
        { label: 'Haiku R1/beta5 (hrev58000, x86_64) — modo seguro', skin: 'haiku',
          cmds: ["set root='(hd0,msdos1)'", "linux16 /boot/haiku_loader --safe-mode"] },
        { label: 'Haiku R1/beta5 (hrev58000, x86_64) — depuración por puerto serie', skin: 'haiku',
          cmds: ["set root='(hd0,msdos1)'", "linux16 /boot/haiku_loader --serial"] }
      ]
    },
    {
      skin: 'amiga',
      label: 'AmigaOS 3.9 (Kickstart 3.1)',
      cmds: [
        "insmod part_msdos",
        "set root='(hd0,msdos2)'",
        "chainloader +1"
      ]
    },
    {
      skin: 'reactos',
      label: 'ReactOS 0.4.15 (i386)',
      cmds: [
        "insmod part_msdos",
        "set root='(hd0,msdos3)'",
        "chainloader /freeldr.sys"
      ]
    },
    {
      skin: 'debian',
      label: 'Debian GNU/Linux 3.0 (woody) — GNOME 1.4',
      cmds: [
        "insmod ext2",
        "set root='(hd0,msdos1)'",
        "linux /boot/vmlinuz-2.2.20-idepci root=/dev/hda1 ro",
        "initrd /boot/initrd.img-2.2.20-idepci"
      ],
      adv: [
        { label: 'Debian GNU/Linux 3.0 (woody) — GNOME 1.4', skin: 'debian',
          cmds: ["set root='(hd0,msdos1)'", "linux /boot/vmlinuz-2.2.20-idepci root=/dev/hda1 ro"] },
        { label: 'Debian GNU/Linux 3.0 (woody) — consola de recuperación', skin: 'tui',
          cmds: ["set root='(hd0,msdos1)'", "linux /boot/vmlinuz-2.2.20-idepci root=/dev/hda1 ro single"] }
      ]
    },
    {
      skin: 'redhat',
      label: 'Red Hat Linux 7.3 (Valhalla) — KDE 2.2.2',
      cmds: [
        "insmod ext3",
        "set root='(hd0,msdos2)'",
        "linux16 /vmlinuz-2.4.18-3 ro root=/dev/hda2 rhgb",
        "initrd16 /initrd-2.4.18-3.img"
      ],
      adv: [
        { label: 'Red Hat Linux 7.3 (Valhalla) — KDE 2.2.2', skin: 'redhat',
          cmds: ["set root='(hd0,msdos2)'", "linux16 /vmlinuz-2.4.18-3 ro root=/dev/hda2 rhgb"] },
        { label: 'Red Hat Linux 7.3 (Valhalla) — modo monousuario', skin: 'redhat',
          cmds: ["set root='(hd0,msdos2)'", "linux16 /vmlinuz-2.4.18-3 ro root=/dev/hda2 single"] }
      ]
    },
    {
      skin: 'nextstep',
      label: 'NeXTSTEP 3.3 (m68k)',
      cmds: [
        "set root='(hd0,msdos4)'",
        "chainloader +1"
      ]
    },
    {
      skin: 'commodore',
      label: 'Commodore 64 (KERNAL V2)',
      cmds: [
        "set root='(hd0,msdos5)'",
        "chainloader /c64/kernal.rom"
      ]
    },
    {
      skin: 'memtest',
      label: 'Memory test (memtest86+)',
      memtest: true,
      cmds: ["linux16 /memtest86+.bin"]
    }
  ];

  /* Entradas para pantallas pequeñas: sistemas de bolsillo y dispositivos. */
  var MOBILE_SYS = [
    {
      skin: 'utouch',
      label: 'Ubuntu Touch 16.04 (OTA-11)',
      cmds: [
        "insmod ext4",
        "set root='(hd0,msdos1)'",
        "linux /boot/vmlinuz-4.4.0-112-generic root=/dev/hda1 ro quiet splash",
        "initrd /boot/initrd.img-4.4.0-112-generic"
      ]
    },
    {
      skin: 'flipper',
      label: 'Flipper Zero (firmware 0.99.1)',
      cmds: [
        "insmod part_msdos",
        "set root='(hd0,msdos2)'",
        "chainloader /flipper/f7-firmware.dfu"
      ]
    },
    {
      skin: 'gameboy',
      label: 'Nintendo Game Boy (DMG-01)',
      cmds: [
        "set root='(hd0,msdos3)'",
        "chainloader /gameboy/dmg_boot.bin"
      ]
    },
    {
      skin: 'psp',
      label: 'Sony PSP-1000 (6.61)',
      cmds: [
        "set root='(hd0,msdos4)'",
        "chainloader /psp/flash0.bin"
      ]
    },
    {
      skin: 'blackberry',
      label: 'BlackBerry OS 7.1 (Bold 9900)',
      cmds: [
        "insmod ext2",
        "set root='(hd0,msdos5)'",
        "linux /boot/zImage root=/dev/hda5 ro"
      ]
    },
    {
      skin: 'webos',
      label: 'Palm webOS 2.1 (Pre 2)',
      cmds: [
        "set root='(hd0,msdos6)'",
        "linux /boot/uImage root=/dev/hda6 ro"
      ]
    },
    {
      skin: 'wp7',
      label: 'Windows Phone 7.5 (Mango)',
      cmds: [
        "insmod part_msdos",
        "set root='(hd0,msdos7)'",
        "chainloader /wp7/ULDR.bin"
      ]
    },
    {
      skin: 'nds',
      label: 'Nintendo DS Lite (NTR-001)',
      cmds: [
        "set root='(hd0,msdos8)'",
        "chainloader /nds/firmware.bin"
      ]
    }
  ];

  var SYS = (window.GAMBA && GAMBA.isMobile()) ? MOBILE_SYS : DESKTOP_SYS;

  var TIMEOUT = (window.GAMBA && GAMBA.isMobile()) ? 9 : 5;
  var timer = null;
  var left = 0;
  var mode = 'menu';
  var sel = 0;
  var itemsNow = [];
  var cliInput = null;
  var memtestTimer = null;

  function saved() {
    try { return localStorage.getItem('gambita-skin') || 'haiku'; } catch (e) { return 'haiku'; }
  }

  function defaultSkin() {
    var d = (window.GAMBA && GAMBA.defaultSkin()) || saved();
    for (var i = 0; i < SYS.length; i++) {
      if (SYS[i].skin === d) return d;
      if (SYS[i].adv) {
        for (var j = 0; j < SYS[i].adv.length; j++) {
          if (SYS[i].adv[j].skin === d) return d;
        }
      }
    }
    return SYS.length ? (SYS[0].skin || 'haiku') : 'haiku';
  }

  function footMenu() {
    var touch = window.GAMBA && GAMBA.isMobile();
    foot.innerHTML = touch
      ? '<p>Toca una entrada para arrancar el sistema.</p>' +
        '<p>También puedes usar las flechas y Enter si tienes teclado.</p>' +
        '<p class="grub-msg" id="grub-msg" aria-live="polite"></p>'
      : '<p>Use the &#8593; and &#8595; keys to select which entry is highlighted.</p>' +
        '<p>Press enter to boot the selected OS, `e\' to edit the commands before booting or `c\' for a command-line.</p>' +
        '<p class="grub-msg" id="grub-msg" aria-live="polite"></p>';
    msg = document.getElementById('grub-msg');
    tickMsg();
  }

  function footNote(html) {
    foot.innerHTML = html;
    msg = null;
  }

  function tickMsg() {
    if (!msg) return;
    if (mode === 'menu' || mode === 'sub') {
      msg.textContent = timer ? 'The highlighted entry will be executed automatically in ' + left + 's.' : '';
    }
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
      if (left <= 0) { stop(); activate(sel); } else { tickMsg(); }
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

  function boot(entry) {
    if (!entry) return;
    stop();
    if (entry.memtest) { showMemtest(); return; }
    if (msg) msg.textContent = '  Booting `' + entry.label + '\' ...';
    apply(entry.skin);
    setTimeout(function () {
      hide();
      document.dispatchEvent(new CustomEvent('gambita:system-boot', { detail: { skin: entry.skin } }));
    }, 650);
  }

  function currentEntry() {
    var it = itemsNow[sel];
    if (!it) return null;
    if (it.kind === 'boot') return it.entry;
    return SYS[it.sys];
  }

  function markSel() {
    var buttons = box.querySelectorAll('.grub-menu button');
    Array.prototype.forEach.call(buttons, function (b, i) {
      b.setAttribute('aria-selected', i === sel ? 'true' : 'false');
    });
  }

  function renderItems(withStar) {
    box.innerHTML = '';
    var list = document.createElement('ul');
    list.className = 'grub-menu';
    list.setAttribute('role', 'listbox');
    list.setAttribute('aria-label', 'Sistemas');
    var def = defaultSkin();

    itemsNow.forEach(function (it, idx) {
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'option');
      b.setAttribute('aria-selected', 'false');
      var star = '';
      if (withStar && it.kind === 'boot' && !it.adv && it.entry.skin === def) star = '*';
      else star = ' ';
      b.textContent = star + it.label;
      b.addEventListener('mouseenter', function () { sel = idx; markSel(); stop(); });
      b.addEventListener('click', function (e) { e.preventDefault(); sel = idx; activate(idx); });
      li.appendChild(b);
      list.appendChild(li);
    });
    box.appendChild(list);
    markSel();
  }

  function renderMenu() {
    mode = 'menu';
    footMenu();
    itemsNow = [];
    SYS.forEach(function (s, i) {
      itemsNow.push({ kind: 'boot', entry: s, sys: i, label: s.label });
      if (s.adv) itemsNow.push({ kind: 'sub', sys: i, label: 'Advanced options for ' + s.label });
    });
    renderItems(true);
  }

  function renderSub(i) {
    mode = 'sub';
    footMenu();
    itemsNow = SYS[i].adv.map(function (e, j) { return { kind: 'boot', entry: e, sys: i, adv: j, label: e.label }; });
    sel = 0;
    renderItems(false);
    if (msg) msg.textContent = 'Press ESC to return to the main menu.';
  }

  function renderEdit() {
    mode = 'edit';
    stop();
    var entry = currentEntry();
    if (!entry) { renderMenu(); return; }
    footNote('<p>Minimum Emacs-like screen editing is supported. TAB lists completions. Press Ctrl-x or F10 to boot, Ctrl-c or F2 for a command-line or ESC to discard edits and return to the GRUB menu.</p>');
    box.innerHTML =
      '<div class="grub-edit">' +
      '<p class="grub-edit-title">setparams \'' + escapeHtml(entry.label) + '\'</p>' +
      '<pre class="grub-edit-cmds">' +
      escapeHtml(entry.cmds.map(function (c) { return '        ' + c; }).join('\n')) +
      '</pre></div>';
  }

  function showCli() {
    mode = 'cli';
    stop();
    footNote('<p>Press ESC to return to the GRUB menu.</p>');
    box.innerHTML =
      '<div class="grub-cli">' +
      '<p class="grub-cli-hint">Minimal BASH-like line editing is supported. For the first word, TAB lists possible command completions. Anywhere else TAB lists possible device or file completions.</p>' +
      '<div class="grub-cli-out" id="grub-cli-out"></div>' +
      '<div class="grub-cli-line"><span>grub&gt;</span> <input id="grub-cli-input" class="grub-cli-input" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Línea de comandos de GRUB"></div>' +
      '</div>';
    cliInput = document.getElementById('grub-cli-input');
    cliInput.focus();
    cliInput.addEventListener('keydown', onCliKey);
  }

  function onCliKey(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      cliInput.removeEventListener('keydown', onCliKey);
      renderMenu();
      return;
    }
    if (e.key !== 'Enter') return;
    e.preventDefault();
    var value = cliInput.value.trim();
    cliInput.value = '';
    if (!value) return;
    var out = document.getElementById('grub-cli-out');
    var p = document.createElement('p');
    var cmd = value.split(/\s+/)[0];
    var text;
    if (cmd === 'help') text = 'help: show this message\nls: list devices and files\nreboot: restart the machine\nboot: boot the selected entry';
    else if (cmd === 'ls') text = '(hd0) (hd0,msdos1) (hd0,msdos2) (hd0,msdos3) (hd0,msdos4) (hd0,msdos5)';
    else if (cmd === 'reboot') { renderMenu(); start(); return; }
    else if (cmd === 'boot') { boot(currentEntry()); return; }
    else text = 'error: command `' + cmd + '\' not found.';
    p.textContent = text;
    out.appendChild(p);
    out.scrollTop = out.scrollHeight;
  }

  function showMemtest() {
    mode = 'memtest';
    stop();
    if (memtestTimer) { clearInterval(memtestTimer); memtestTimer = null; }
    footNote('<p>Press ESC to return to the GRUB menu.</p>');
    var pct = 0;
    box.innerHTML =
      '<div class="grub-memtest">' +
      '<p class="grub-memtest-title">memtest86+ v1.11</p>' +
      '<p>RAM: 128M</p>' +
      '<p>Pass  1  Test  0%</p>' +
      '<p class="grub-memtest-bar" id="grub-memtest-bar">[                    ]</p>' +
      '</div>';
    var bar = document.getElementById('grub-memtest-bar');
    memtestTimer = setInterval(function () {
      pct += 4;
      var n = Math.min(20, Math.round(pct / 5));
      if (bar) {
        bar.textContent = '[' + new Array(n + 1).join('#') + new Array(20 - n + 1).join(' ') + '] ' + Math.min(pct, 100) + '%';
      }
      if (pct >= 100) { clearInterval(memtestTimer); memtestTimer = null; }
    }, 160);
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function activate(i) {
    var it = itemsNow[i];
    if (!it) return;
    if (it.kind === 'sub') { renderSub(it.sys); return; }
    boot(it.entry);
  }

  function onKey(e) {
    if (mode === 'edit') {
      if (e.key === 'Escape') { e.preventDefault(); renderMenu(); return; }
      if (e.key === 'F10' || (e.ctrlKey && e.key.toLowerCase() === 'x')) { e.preventDefault(); boot(currentEntry()); return; }
      if (e.key === 'F2' || (e.ctrlKey && e.key.toLowerCase() === 'c')) { e.preventDefault(); showCli(); return; }
      return;
    }
    if (mode === 'cli' || mode === 'memtest') {
      if (e.key === 'Escape') { e.preventDefault(); renderMenu(); }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault(); stop(); sel = (sel + 1) % itemsNow.length; markSel(); tickMsg();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault(); stop(); sel = (sel - 1 + itemsNow.length) % itemsNow.length; markSel(); tickMsg();
    } else if (e.key === 'Enter') {
      e.preventDefault(); activate(sel);
    } else if (e.key === 'e') {
      e.preventDefault(); stop(); renderEdit();
    } else if (e.key === 'c') {
      e.preventDefault(); stop(); showCli();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      if (mode === 'sub') { renderMenu(); }
      else { stop(); if (msg) msg.textContent = ''; }
    } else if (e.key !== 'Shift' && e.key !== 'Tab') {
      stop();
    }
  }

  function show() {
    mode = 'menu';
    stop();
    renderMenu();
    var def = defaultSkin();
    sel = 0;
    for (var i = 0; i < itemsNow.length; i++) {
      if (itemsNow[i].kind === 'boot' && !itemsNow[i].adv && itemsNow[i].entry.skin === def) { sel = i; break; }
    }
    markSel();
    grub.hidden = false;
    document.body.classList.add('grub-open');
    document.addEventListener('keydown', onKey);
    start();
  }

  document.addEventListener('gambita:grub', show);

  var params = new URLSearchParams(location.search);
  var q = params.get('skin');
  var known = !!(q && window.GAMBA ? GAMBA.ALL.indexOf(q) >= 0 : SYS.some(function (s) {
    return s.skin === q || (s.adv && s.adv.some(function (a) { return a.skin === q; }));
  }));
  var noBoot = params.get('noboot') === '1';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (q && known) {
    window.__gambitaDirectBoot = true;
    apply(q);
    hide();
    if (!noBoot && !reduce) {
      setTimeout(function () {
        document.dispatchEvent(new CustomEvent('gambita:system-boot', { detail: { skin: q } }));
      }, 40);
    }
    return;
  }
  if (params.get('reboot') === '1') {
    try { history.replaceState(null, '', '/'); } catch (e) { /* ignore */ }
  }

  /* Sin POST (modo de pruebas o navegador sin JS para el POST): menú directo. */
  if (noBoot || !document.getElementById('post')) show();
})();
