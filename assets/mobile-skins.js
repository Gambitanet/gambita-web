/* Registro de skins de escritorio y de dispositivos móviles.
   Las skins móviles solo se ofrecen en pantallas pequeñas (<= 760 px),
   las de escritorio en el resto. ?skin=<id> permite previsualizar
   cualquiera de ellas en cualquier tamaño. */
(function () {
  var MOBILE = ['utouch', 'flipper', 'gameboy', 'psp', 'blackberry', 'webos', 'wp7', 'nds'];
  var DESKTOP = ['haiku', 'amiga', 'reactos', 'debian', 'redhat', 'nextstep', 'commodore', 'tui'];
  var ALL = DESKTOP.concat(MOBILE);
  var MOBILE_DEFAULT = 'utouch';
  var DESKTOP_DEFAULT = 'haiku';

  function isMobile() {
    try {
      return window.matchMedia('(max-width: 760px)').matches;
    } catch (e) {
      return window.innerWidth <= 760;
    }
  }

  function saved() {
    try { return localStorage.getItem('gambita-skin'); } catch (e) { return null; }
  }

  function params() {
    try { return new URLSearchParams(location.search); } catch (e) { return { get: function () { return null; } }; }
  }

  function pool() { return isMobile() ? MOBILE : DESKTOP; }

  function defaultSkin() {
    var q = params().get('skin');
    if (q && ALL.indexOf(q) >= 0) return q;
    var s = saved();
    if (s && pool().indexOf(s) >= 0) return s;
    return isMobile() ? MOBILE_DEFAULT : DESKTOP_DEFAULT;
  }

  /* Skin inicial: la guardada si pertenece al contexto actual; si no,
     la predeterminada de este contexto. */
  function initialSkin() {
    return defaultSkin();
  }

  window.GAMBA = {
    MOBILE: MOBILE,
    DESKTOP: DESKTOP,
    ALL: ALL,
    MOBILE_DEFAULT: MOBILE_DEFAULT,
    DESKTOP_DEFAULT: DESKTOP_DEFAULT,
    isMobile: isMobile,
    saved: saved,
    defaultSkin: defaultSkin,
    initialSkin: initialSkin
  };

  /* Fija la skin antes del primer pintado para que no parpadee la de
     escritorio al entrar desde el móvil (o al revés). */
  var q = params().get('skin');
  if (q && ALL.indexOf(q) >= 0) {
    document.body.className = 'skin-' + q;
  } else {
    var s = saved();
    document.body.className = 'skin-' + (s && pool().indexOf(s) >= 0 ? s : (isMobile() ? MOBILE_DEFAULT : DESKTOP_DEFAULT));
  }

  /* Los iconos del escritorio son de Haiku; las skins móviles usan sus
     propios glifos monocromos. Se cambia el <use> según la skin activa. */
  function currentSkin() {
    var m = document.body.className.match(/skin-([a-z0-9]+)/);
    return m ? m[1] : 'haiku';
  }

  /* Cada sistema de escritorio tiene su propio juego de iconos, dibujado
     para esa skin. Haiku y ReactOS usan sus assets reales (SVG/PNG) y TUI
     no muestra iconos. Las skins móviles comparten los glifos #g-*. */
  var DESKTOP_ICONS = {
    haiku: 'i-',
    reactos: 'i-',
    tui: 'i-',
    amiga: 'a-',
    debian: 'd-',
    redhat: 'r-',
    nextstep: 'n-',
    commodore: 'c-'
  };

  function iconPrefix() {
    var s = currentSkin();
    if (MOBILE.indexOf(s) >= 0) return 'g-';
    return DESKTOP_ICONS[s] || 'g-';
  }

  function syncIcons() {
    var mobile = MOBILE.indexOf(currentSkin()) >= 0;
    var prefix = '#' + iconPrefix();
    var uses = document.querySelectorAll('svg[data-icon] use');
    Array.prototype.forEach.call(uses, function (u) {
      var svg = u.parentNode;
      var key = svg && svg.getAttribute ? svg.getAttribute('data-icon') : null;
      if (!key) return;
      var href = prefix + key;
      u.setAttribute('href', href);
      u.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', href);
    });
    document.body.setAttribute('data-icons', mobile ? 'mobile' : (iconPrefix() === 'i-' ? 'native' : 'skin'));
  }

  syncIcons();
  new MutationObserver(syncIcons).observe(document.body, { attributes: true, attributeFilter: ['class'] });
})();
