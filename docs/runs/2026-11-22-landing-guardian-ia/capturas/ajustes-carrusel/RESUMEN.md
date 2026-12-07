# Ajustes puntuales — promo A y carrusel de «Acompañar»

Run: `2026-11-22-landing-guardian-ia` · Fecha: 2026-12-07
Alcance: eliminar el overlay de la promo A y convertir `#acompanar` en un carrusel horizontal real en todos los anchos. Sin tocar copy, fotos, límites, descarga, FAQ, hero ni galería de producto. Sin publicar.

## Archivos

- `index.html` — promo A con una sola imagen; controles del carrusel y `id` del rail.
- `styles/sections.css` — limpieza del overlay; rail, track, tarjetas, controles y scrollbar.
- `styles/motion.css` — eliminados `media-frame`, `landscape-track` y `--promo-media`; se conservan `landscape-spiral` y `landscape-depth`.
- `scripts/main.js` — control del carrusel: paso de una tarjeta + gap, botones, flechas, snap y estados.
- `docs/runs/2026-11-22-landing-guardian-ia/capturas/ajustes-carrusel/` — capturas antes/después, detalle de scrollbar, `reporte.json`, `reporte-antes.json` y este resumen.

`assets/art/sobremesa.jpg` permanece en el repositorio, pero ya no se referencia desde la landing.

## Promo A

Antes: `panel-tutor.jpg` con un segundo `<img class="promo__media-frame">` (`sobremesa.jpg`) revelado por `clip-path`; se veía una costura vertical entre ambas fotos.

Después:

- Un solo `<img>`: `assets/art/panel-tutor.jpg`, `alt="Un portátil muestra un ejemplo ilustrativo de actividad."`, `naturalWidth` 768.
- Sin `.promo__media-frame`, sin `@keyframes media-frame` y sin el `view-timeline-name: --promo-media`.
- La imagen cubre `.promo__media` (el tratamiento compartido de promo la escala 1,06 y el contenedor la recorta) y conserva el degradado `linear-gradient(90deg, …)` del arte.
- `overlayPresent = false`, `clipPath = none`, `containsMedia = true` en 1440, 2048, 390, 1024 y 2560.

## Carrusel de «Acompañar»

Antes: 3 columnas iguales a 1440/2048/2560 (sin overflow), y en 390 un rail con `scroll-snap-type: x proximity` pero sin controles ni barra visible.

Después:

- `.scroll-landscape__rail`: `overflow-x: auto`, `overflow-y: hidden`, `scroll-snap-type: x mandatory`, `scroll-padding-inline: var(--gutter)`, `scrollbar-width: thin`, `scrollbar-color: var(--sage-300) var(--pine-900)`, `overscroll-behavior-inline: contain` y `-webkit-overflow-scrolling: touch`.
- `.scroll-landscape__track`: `display: grid`, `grid-auto-flow: column`, `grid-auto-columns: clamp(320px, 42vw, 640px)`, `width: max-content`, gap actual y `perspective: 1000px`.
- Cada `article`: `scroll-snap-align: start`.
- Controles «Anterior» / «Siguiente» en la cabecera, con `aria-label`, `aria-controls="acompanar-rail"` y `disabled` en los extremos. 44 px de alto.
- El rail conserva `role="group"`, `tabindex="0"` y `aria-label="Tres momentos para acompañar"`. Foco visible con `outline-offset: -2px` para no quedar recortado por el borde del viewport.
- El JS mide `ancho de tarjeta + column-gap` y llama `scrollBy` con `behavior: "smooth"` salvo `prefers-reduced-motion: reduce` o el interruptor manual de movimiento (entonces `"auto"`). Los botones se sincronizan en `scroll`, `resize`, `load` y `fonts.ready`. Las flechas del teclado también avanzan una tarjeta.
- `landscape-track` (±14 px) eliminado: `transform` del track = `none` en todos los anchos. Se conservan `landscape-spiral` (matrix3d en 1440/2048) y el parallax de las capas de cordillera.

### Medidas del rail

Medido con Playwright sobre Chrome, ventana sin scrollbars de harness (salvo el detalle indicado):

| Viewport | Rail client | Rail scroll | Máx. scroll | 3.ª tarjeta al final | Overflow de página | Consola / requests |
|---|---:|---:|---:|---|---:|---|
| 1440 × 900 | 1440 | 2043 | 603 | Completa | 0 | 0 / 0 |
| 2048 × 1080 | 2000 | 2216 | 216 | Completa | 0 | 0 / 0 |
| 390 × 844 | 390 | 1023 | 633 | Completa | 0 | 0 / 0 |
| 1024 × 768 | 1024 | 1454 | 430 | Completa | 0 | 0 / 0 |
| 2560 × 1440 | 2080 | 2296 | 216 | Completa | 0 | 0 / 0 |

Comportamiento comprobado:

- 1440 / 2048 / 1024 / 2560: «Siguiente» avanza una tarjeta + gap y el navegador lo limita al máximo del rail; la tercera tarjeta queda completamente visible. «Anterior» vuelve a 0.
- 390: «Siguiente» va a 328 (una tarjeta + gap) y luego a 633 (final); «Anterior» vuelve a 328 y a 0. Swipe táctil simulado por CDP: 0 → 328 con snap.
- Rueda horizontal: 0 → 603 en 1440; 0 → 328 en 390; snap a una tarjeta.
- Snap: un scroll intermedio a 18 % del máximo vuelve a 0; el swipe y las flechas se asientan en 328.
- Barra: `scrollbar-height = 10 px`, thumb `sage-300`, track `pine-900` (captura `detalle-1440-rail-scrollbar.png`). En las capturas principales el harness de Playwright oculta las scrollbars; por eso el detalle se tomó con `--hide-scrollbars` desactivado.
- Movimiento reducido: el clic salta de 0 a 603 sin animación; las imágenes del carrusel quedan con `transform: none`.

## Accesibilidad

- axe-core 4.14.1, reglas por defecto, con la sección en su estado final:
  - 1440: `#acompanar` 0 violaciones; `.promo--a` 0.
  - 390: `#acompanar` 0; `.promo--a` 0.
- Full page al inicio: 1 violación `color-contrast` con 8 nodos a 1440 y 7 a 390; idénticos al baseline anterior. Son nodos preexistentes (opacidad de `section-arrival` fuera de pantalla y `#send-title` / `.limits__close`); no se añadió ninguno nuevo.
- Botones 44 px de alto; `aria-label`, `aria-controls` y `disabled` presentes; foco visible en botones y rail; flechas del teclado operativas.
- Sin errores de consola y sin requests fallidos en los cinco viewports.

## Estático

| Comprobación | Resultado |
|---|---|
| `npx --yes html-validate@11.21.1 index.html legal.html` | exit 0 |
| `css-tree` 3.2.1 sobre `tokens.css`, `base.css`, `sections.css`, `motion.css` | 4/4 OK |
| `node --check scripts/main.js` | exit 0 |

## Capturas

En `docs/runs/2026-11-22-landing-guardian-ia/capturas/ajustes-carrusel/`:

- Antes: `antes-1440-promo-a.png`, `antes-1440-carrusel.png`, `antes-2048-promo-a.png`, `antes-2048-carrusel.png`, `antes-390-promo-a.png`, `antes-390-carrusel.png`.
- Después: `despues-{1440,2048,390,1024,2560}-promo-a.png`, `despues-{1440,2048,390,1024,2560}-carrusel.png` y `despues-{1440,2048,390}-carrusel-final.png` (estado con la tercera tarjeta alcanzada).
- Detalle: `detalle-1440-rail-scrollbar.png`.
- Datos: `reporte.json` (medidas, axe, antes/después, movimiento, scrollbar) y `reporte-antes.json`.

## Concesiones

- El paso de los botones es exactamente una tarjeta + gap, pero en 1440/2048/1024/2560 el navegador lo limita al máximo porque se ven dos tarjetas a la vez y el overflow restante es menor que un paso completo. La tercera tarjeta queda entera al final; en 390 hacen falta dos pulsaciones.
- El efecto 3D `landscape-spiral` sigue limitado a `min-width: 900px` y `min-height: 820px`, como antes. A 390 no hay 3D (el efecto original tampoco se aplicaba); el parallax de la cordillera sí se mantiene.
- En anchos ≥ 1932 px el rail ahora usa el mismo ancho que la cabecera (`--max + 2 × gutter`) para que la primera tarjeta alinee con el título; antes quedaba 106–160 px más adentro.
- La imagen de la promo A mantiene el zoom compartido de las promos (`scale(1.06)`); el recorte lo hace `.promo__media`, sin costura.
- No se publicó nada.
