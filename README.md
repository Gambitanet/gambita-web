# gambita.net

Web de `gambita.net`: portada tipo escritorio con selector de arranque GRUB, skins de sistemas clásicos y páginas de servicios y privacidad.

## Estado

- [x] Portada con escritorio y ventanas (arrastrar, minimizar, maximizar, cerrar).
- [x] Ventanas abiertas dentro del escritorio (sin cambiar de página).
- [x] Menú contextual con clic derecho (estilo Haiku).
- [x] Selector de arranque GRUB en la portada para elegir la skin.
- [x] Skins: Haiku, AmigaOS, ReactOS, KDE 1.x, NeXTSTEP, Commodore 64, Terminal (TUI).
- [x] Página de servicios de desarrollo web y móvil.
- [x] Página de política de privacidad.
- [x] Página 404 con estilo kernel panic.
- [ ] Iconos originales/open-source por sistema integrados en cada skin (pendiente: conversión HVIF de Haiku y selección final de packs por licencia).
- [ ] Réplica visual exacta por sistema (no completada; ver notas de licencias).

## Despliegue

El sitio se sirve como estático con nginx. La configuración de referencia está en `deploy/nginx/gambita.net.conf` (cópiala desde el repo de vigia o ajústala al servidor).

## Licencias y avisos

- El código de esta web es propio del proyecto.
- Los iconos actuales son dibujos SVG propios, salvo la referencia a los recursos de Haiku (MIT) en el repositorio de Haiku.
- No se incluyen iconos originales propietarios de Microsoft, Apple/NeXT, Hyperion/Commodore o AmigaOS.
- Haiku es una marca de Haiku, Inc. Los demás nombres pertenecen a sus titulares.

## Notas de iconos (pendiente de integrar)

- **AmigaOS (opciones abiertas/convertidas a revisar):**
  - OpenAmiga Emblem-icons (`emblem.iconmodule`, incluye conjunto Glenz).
  - `tanshoku/amiga-MWB-icons` (GitHub): ~6000 iconos `.info` clásicos de MagicWB convertidos a PNG para uso en sistemas modernos. Revisar README/licencia y términos de autores originales antes de redistribuir.
  - File Icons: incluye icono/logotipo de AmigaOS bajo licencia ISC (útil para UI moderna, no es un pack completo de Workbench).
- **ReactOS:** iconos GPL en el repo de ReactOS (`dll/win32/.../res/icons`), convertibles.
- **GNUstep:** iconos/imágenes GPL/LGPL en `libs-gui/Images`.
- **Haiku:** iconos MIT en `haiku/haiku/data/artwork/icons` (HVIF), requieren conversión.
