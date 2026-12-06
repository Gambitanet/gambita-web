(function () {
  var el = document.getElementById('post');
  if (!el) return;

  /* Acceso directo a una skin o a GRUB: no pasamos por el POST inicial,
     pero el POST sigue disponible para reinicios y encendidos. */
  var skipInitial = false;
  if (window.__gambitaDirectBoot) skipInitial = true;
  var grub = document.getElementById('grub');
  if (grub && !grub.hidden) skipInitial = true;
  var params = new URLSearchParams(location.search);
  if (params.get('noboot') === '1') skipInitial = true;

  /* Retrato ASCII de Gamba, la perra de la casa. */
  var DOG = [
    "            /\\                 /\\",
    "           /  \\               /  \\",
    "          /    \\_____________/    \\",
    "         /                         \\",
    "        |    __             __      |",
    "        |   /  \\           /  \\     |",
    "        |   \\__/           \\__/     |",
    "        |             ___           |",
    "         \\           /   \\          |",
    "          \\         |  o  |         |",
    "           \\        |     |         |",
    "            \\       |     |        /",
    "             \\      |     |       /",
    "              \\     |     |      /",
    "               \\    |     |     /",
    "                \\   |     |    /",
    "                 \\  |_____|   /",
    "                  \\   |  |   /",
    "                   \\  |  |  /",
    "                    \\ |  | /",
    "                     \\|__|/",
    "                       \\/"
  ].join('\n');

  var DETECT = [
    ['Detecting IDE Primary Master   ... ', 'ST340823A'],
    ['Detecting IDE Primary Slave    ... ', 'None'],
    ['Detecting IDE Secondary Master ... ', 'CD-ROM 52X'],
    ['Detecting IDE Secondary Slave  ... ', 'None'],
    ['Detecting Floppy Drive A:      ... ', '1.44M, 3.5 in.'],
    ['Detecting Serial Port(s)       ... ', '3F8 2F8'],
    ['Detecting Parallel Port(s)     ... ', '378']
  ];

  var BOOT_DEVICES = [
    'Floppy Drive A:',
    'IDE-0 : ST340823A',
    'CD-ROM : ATAPI 52X',
    'Network Boot (PXE)'
  ];

  var mode = 'post';
  var timers = [];
  var finished = false;
  var hideTimer = null;
  var bmSel = 1;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function later(fn, ms) {
    timers.push(setTimeout(fn, ms));
  }

  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  function logoHtml() {
    return '<div class="post-logo">' +
      '<pre class="post-dog" aria-hidden="true">' + DOG + '</pre>' +
      '<div class="post-brand"><b>gambita</b><span>systems</span></div>' +
      '</div>';
  }

  function shell(lines, foot) {
    el.className = 'post post-main';
    el.innerHTML = logoHtml() +
      '<div class="post-text">' +
      '<p class="post-head">gambita BIOS (C) 1995 gambita.net<br>Version 4.51PG</p>' +
      '<div class="post-lines" id="post-lines">' + lines + '</div>' +
      '<div class="post-foot" id="post-foot">' + foot + '</div>' +
      '</div>';
  }

  function addLine(html) {
    var box = document.getElementById('post-lines');
    if (!box) return null;
    var p = document.createElement('p');
    p.innerHTML = html;
    box.appendChild(p);
    return p;
  }

  function footHtml() {
    return '<p>Press DEL to enter SETUP</p>' +
      '<p>Press F12 for Boot Menu</p>' +
      '<p class="post-id">06/12/2026-i440FX-2A59CG0AC-00</p>';
  }

  function startPost() {
    clearTimers();
    if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
    finished = false;
    mode = 'post';
    document.body.classList.add('posting');
    el.hidden = false;
    el.classList.remove('post-leaving');
    shell('', '');
    addLine('Main Processor : Intel Pentium-S 100MHz');

    addLine('Memory Testing : <span class="post-mem" id="post-mem">0K</span>');
    var mem = document.getElementById('post-mem');

    if (reduce) {
      revealAll();
      return;
    }

    var value = 0;
    var total = 32768;
    var memTimer = setInterval(function () {
      value += 1024;
      if (mem) mem.textContent = Math.min(value, total) + 'K';
      if (value >= total) {
        clearInterval(memTimer);
        if (mem) mem.textContent = total + 'K OK';
        setTimeout(revealDetect, 260);
      }
    }, 55);
    timers.push(memTimer);
  }

  function revealDetect() {
    if (mode !== 'post' || finished) return;
    var i = 0;
    var timer = setInterval(function () {
      if (mode !== 'post' || finished) { clearInterval(timer); return; }
      if (i >= DETECT.length) {
        clearInterval(timer);
        var foot = document.getElementById('post-foot');
        if (foot) foot.innerHTML = footHtml();
        later(function () { finish(); }, 1100);
        return;
      }
      addLine(DETECT[i][0] + '<span class="post-ok">' + DETECT[i][1] + '</span>');
      i += 1;
    }, 130);
    timers.push(timer);
  }

  function revealAll() {
    var mem = document.getElementById('post-mem');
    if (mem) mem.textContent = '32768K OK';
    DETECT.forEach(function (d) {
      addLine(d[0] + '<span class="post-ok">' + d[1] + '</span>');
    });
    var foot = document.getElementById('post-foot');
    if (foot) foot.innerHTML = footHtml();
    later(function () { finish(); }, 1400);
  }

  function finish() {
    if (finished) return;
    finished = true;
    mode = 'done';
    clearTimers();
    el.classList.add('post-leaving');
    hideTimer = setTimeout(function () {
      hideTimer = null;
      el.hidden = true;
      el.className = 'post';
      el.innerHTML = '';
      document.body.classList.remove('posting');
      document.dispatchEvent(new Event('gambita:grub'));
    }, 180);
  }

  function openSetup() {
    clearTimers();
    mode = 'setup';
    el.className = 'post post-bios';
    el.innerHTML =
      '<div class="bios">' +
      '<div class="bios-title">ROM PCI/ISA BIOS (2A59CG0A)<br>CMOS SETUP UTILITY &mdash; AWARD SOFTWARE, INC.</div>' +
      '<div class="bios-menu">' +
      '<span class="on">STANDARD CMOS SETUP</span>' +
      '<span>BIOS FEATURES SETUP</span>' +
      '<span>CHIPSET FEATURES SETUP</span>' +
      '<span>PNP/PCI CONFIGURATION</span>' +
      '<span>LOAD BIOS DEFAULTS</span>' +
      '<span>SAVE &amp; EXIT SETUP</span>' +
      '</div>' +
      '<div class="bios-body">' +
      '<p><b>Date (mm:dd:yy)</b><span>Sun, Dec 06 2026</span></p>' +
      '<p><b>Time (hh:mm:ss)</b><span>12:00:00</span></p>' +
      '<p><b>HARD DISKS</b><span>TYPE&nbsp;&nbsp;SIZE&nbsp;&nbsp;CYLS&nbsp;&nbsp;HEAD&nbsp;&nbsp;PRECOMP&nbsp;&nbsp;LANDZ&nbsp;&nbsp;SECTOR</span></p>' +
      '<p><b>Primary Master</b><span>User&nbsp;&nbsp;40021&nbsp;&nbsp;4866&nbsp;&nbsp;16&nbsp;&nbsp;0&nbsp;&nbsp;4865&nbsp;&nbsp;63</span></p>' +
      '<p><b>Primary Slave</b><span>None&nbsp;&nbsp;0&nbsp;&nbsp;0&nbsp;&nbsp;0&nbsp;&nbsp;0&nbsp;&nbsp;0&nbsp;&nbsp;0</span></p>' +
      '<p><b>Secondary Master</b><span>CDROM&nbsp;&nbsp;0&nbsp;&nbsp;0&nbsp;&nbsp;0&nbsp;&nbsp;0&nbsp;&nbsp;0&nbsp;&nbsp;0</span></p>' +
      '<p><b>Drive A</b><span>1.44M, 3.5 in.</span></p>' +
      '<p><b>Drive B</b><span>None</span></p>' +
      '<p><b>Video</b><span>EGA/VGA</span></p>' +
      '<p><b>Halt On</b><span>All Errors</span></p>' +
      '<p><b>Base Memory</b><span>640K</span></p>' +
      '<p><b>Extended Memory</b><span>32768K</span></p>' +
      '</div>' +
      '<div class="bios-foot">Esc : Quit&nbsp;&nbsp;&nbsp;&uarr;&darr;&rarr;&larr; : Select Item&nbsp;&nbsp;&nbsp;F10 : Save &amp; Exit Setup</div>' +
      '</div>';
  }

  function leaveSetup() {
    mode = 'post';
    shell('', '');
    addLine('Main Processor : Intel Pentium-S 100MHz');
    addLine('Memory Testing : <span class="post-mem">32768K OK</span>');
    DETECT.forEach(function (d) {
      addLine(d[0] + '<span class="post-ok">' + d[1] + '</span>');
    });
    var foot = document.getElementById('post-foot');
    if (foot) foot.innerHTML = footHtml();
    later(function () { finish(); }, 900);
  }

  function openBootMenu() {
    clearTimers();
    mode = 'bootmenu';
    bmSel = 1;
    el.className = 'post post-bootmenu';
    el.innerHTML =
      '<div class="bootmenu">' +
      '<p class="bm-title">Boot Menu</p>' +
      '<p class="bm-hint">Select boot device</p>' +
      '<ol id="bm-list"></ol>' +
      '<p class="bm-foot">&uarr;&darr; : Select&nbsp;&nbsp;&nbsp;Enter : Boot&nbsp;&nbsp;&nbsp;Esc : Cancel</p>' +
      '</div>';
    renderBootMenu();
  }

  function renderBootMenu() {
    var list = document.getElementById('bm-list');
    if (!list) return;
    list.innerHTML = '';
    BOOT_DEVICES.forEach(function (dev, i) {
      var li = document.createElement('li');
      li.textContent = (i + 1) + '. ' + dev;
      if (i === bmSel) li.className = 'on';
      li.addEventListener('click', function () { bmSel = i; bootFromMenu(); });
      list.appendChild(li);
    });
  }

  function bootFromMenu() {
    if (mode !== 'bootmenu') return;
    mode = 'booting';
    el.className = 'post post-main';
    el.innerHTML = '<div class="post-text"><p class="post-head">Booting from ' +
      BOOT_DEVICES[bmSel] + '...</p></div>';
    later(function () { finish(); }, 850);
  }

  function onKey(e) {
    if (finished || el.hidden) return;
    if (mode === 'setup') {
      if (e.key === 'Escape') { e.preventDefault(); leaveSetup(); }
      return;
    }
    if (mode === 'bootmenu') {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        bmSel = (bmSel + 1) % BOOT_DEVICES.length;
        renderBootMenu();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        bmSel = (bmSel - 1 + BOOT_DEVICES.length) % BOOT_DEVICES.length;
        renderBootMenu();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        bootFromMenu();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        mode = 'post';
        leaveSetup();
      }
      return;
    }
    if (mode !== 'post') return;
    if (e.key === 'Delete' || e.key === 'Del') {
      e.preventDefault();
      openSetup();
      return;
    }
    if (e.key === 'F12') {
      e.preventDefault();
      openBootMenu();
      return;
    }
    if (['Shift', 'Control', 'Alt', 'Meta', 'OS', 'CapsLock'].indexOf(e.key) >= 0) return;
    e.preventDefault();
    finish();
  }

  document.addEventListener('keydown', onKey);
  el.addEventListener('click', function (e) {
    if (mode === 'post' && e.target === el) finish();
  });

  document.addEventListener('gambita:post', function () {
    startPost();
  });

  if (!skipInitial) startPost();
})();
