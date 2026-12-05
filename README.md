# gambita.net

Web de `gambita.net`: portada tipo escritorio con selector de arranque GRUB, skins de sistemas clásicos y páginas de servicios y privacidad.

## Estado

- [x] Portada con escritorio y ventanas (arrastrar, minimizar, maximizar, cerrar).
- [x] Ventanas abiertas dentro del escritorio (sin cambiar de página).
- [x] Menú contextual con clic derecho (estilo Haiku).
- [x] Selector de arranque GRUB con aspecto de GRUB 2 real (cabecera, recuadro, resaltado, instrucciones y cuenta atrás).
- [x] Skins: Haiku, AmigaOS, ReactOS, KDE 1.x, NeXTSTEP, Commodore 64, Terminal (TUI).
- [x] Escritorio Haiku fiel a las capturas: deskbar vertical arriba a la derecha (hoja, bandeja, reloj, lista de ventanas), iconos en columna a la izquierda, ventanas con pestaña amarilla y botones close/min/zoom.
- [x] Menú propio de cada sistema en el botón del escritorio (Haiku, Workbench, Inicio, K, Workspace, C64, TUI).
- [x] Apagar y reiniciar con secuencia de apagado e intro de arranque propia de cada sistema; la TUI simula una Debian 3.0 (woody) antigua.
- [x] Página de servicios de desarrollo web y móvil, diseño gráfico y experto en IA.
- [x] Página de política de privacidad.
- [x] Página 404 con estilo kernel panic.
- [x] Iconos ReactOS (GPL) integrados en la skin ReactOS; iconos SVG propios en el resto.
- [ ] Conversión de los iconos HVIF originales de Haiku (MIT) para la skin Haiku.
- [ ] Réplica visual exacta del resto de sistemas (no completada; ver notas de licencias).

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
