# Acompañar con scroll horizontal — cuatro momentos

Run: `2026-11-22-landing-guardian-ia` · Fecha: 2026-12-07
Alcance: `#acompanar` pasa de carrusel horizontal a recorrido horizontal gobernado por el scroll de la página en desktop alto. Cuarta tarjeta con `sobremesa.jpg`, copy y `aria-label` nuevos. Sin tocar hero, galería de producto, promos, señales, límites, descarga, FAQ ni legal. Sin publicar.

## Archivos

- `index.html` — cuarto artículo; párrafo y `aria-label` del rail; `tabindex` del rail pasa a JS para que no sea un foco vacío en el grid estático; versión de caché `scroll-9`.
- `styles/sections.css` — geometría del pin, traslación del track, fallback en grid, tarjeta de papel con foto insertada y radios concéntricos.
- `styles/motion.css` — se retira `landscape-spiral`; el parallax de cordillera sigue el progreso del pin; se retira el bloque sticky fijo de 900/820 que ahora calcula JS.
- `scripts/main.js` — medición del recorrido real, progreso 1:1, traslación y 3D por imagen; el carrusel nativo queda para móvil y alturas cortas; primado de imágenes al acercarse la sección.
- `docs/runs/2026-11-22-landing-guardian-ia/capturas/horizontal-scroll/` — capturas, `reporte.json`, este resumen.

## Contenido

- Cuarta tarjeta: `assets/art/sobremesa.jpg` (900×600, `alt=""`, `loading="lazy"`), título **Hagan una pausa**, texto **Dejen el teléfono en la mesa y conversen sin pantallas.**
- Párrafo: **Cuatro momentos para usar las señales de IA Guardian y hablar sobre lo que pasa en el teléfono.**
- `aria-label` del rail: **Cuatro momentos para acompañar.**
- Las tres tarjetas anteriores conservan fotos, títulos y textos.

## Cómo funciona

1. JS mide `travel = round(trackWidth − (rail.clientWidth − paddingInline))` y fija la altura de la sección en `100svh − navH + travel + 26svh`. El margen final de `26svh` mantiene la cuarta tarjeta completa antes de liberar la sección.
2. El progreso es `p = clamp((scrollY − (sectionTop − navH)) / travel, 0, 1)`. La traslación es `translate3d(−travel × p, 0, 0)`: 1 px de scroll = 1 px de track.
3. El stage es `sticky; top: var(--nav-h)` con alto `100svh − nav-h`. Al terminar `p = 1`, la sección se libera y sigue el flujo normal.
4. Cada foto recibe `rotateY`, `scale` y `translateZ` según su centro contra el centro del viewport: `d = clamp((centroTarjeta − centroViewport) / mitadViewport, −1, 1)`.
   - `rotateY = d × 14°`
   - `scale = 1 − |d| × 0,07` (1 en el centro, 0,93 en los bordes)
   - `translateZ = −|d| × 58px`
   - `perspective: 1000px`
5. Solo se transforma la `img`. El cuerpo de la tarjeta y el heading conservan `transform: none` (comprobado en todos los stops).
6. En el pin, las flechas, el scrollbar y el scroll nativo del rail quedan fuera (`overflow: clip`, `scrollbar-width: none`, botones `display:none`, `tabindex=-1`). La rueda horizontal no mueve el rail: `scrollLeft` se queda en 0.
7. El fondo de cordillera conserva sus tres capas; durante el pin su traslación sigue `p` (±`--depth`), de modo que acompaña el recorrido horizontal. Fuera del pin queda la animación de scroll-timeline existente.

## Medidas

| Viewport | Modo | Alto sección | Alto stage | Recorrido | Tarjeta | Inicio | Final (4.ª) |
|---|---|---:|---:|---:|---:|---|---|
| 1440 × 900 | pin | 2282 px | 812 px | 1236 px | 604,8 px | 2 completas + 3.ª asomando | x 748,8–1353,6 · completa |
| 2048 × 1080 | pin | 2156,8 px | 992 px | 884 px | 640 px | 2 completas + 3.ª asomando | x 1264,3–1904,3 · completa |
| 2560 × 1440 | pin | 2610,4 px | 1352 px | 884 px | 640 px | 3 completas + 4.ª asomando | x 1520,3–2160,3 · completa |
| 1024 × 768 | carrusel | 666,4 px | 666,4 px | nativo | 430,1 px | 2 completas + 3.ª asomando | scrollLeft 881 · x 532,1–962,2 · completa |
| 390 × 844 | carrusel | 671,4 px | 671,4 px | nativo | 320 px | 1 completa + 2.ª asomando | scrollLeft 961 · x 46,4–366,4 · completa |

- Altura del stage = `100svh − 88px` en los tres desktop con pin; `stageTop = 88` durante todo el recorrido.
- 1440: `p=0` en `scrollY 7172`, `p=1` en `8408`; a `9038` el stage ya salió del pin (`stageTop −308`).
- 2048: `p=0` en `8147`, `p=1` en `9031`. 2560: `p=0` en `9299`, `p=1` en `10183`.
- `sectionHeight − stageHeight = travel + 26svh` en los tres casos.
- Página sin overflow horizontal y sin errores de consola ni requests fallidos en los cinco viewports.

## 3D de las fotos

| Estado | Tarjeta | `rotateY` | `scale` | `translateZ` |
|---|---|---:|---:|---:|
| Centro exacto (p 0,2437) | 2 | 0,01° | 1,000 | 0 px |
| Centro exacto (p 0,7558) | 3 | 0,00° | 1,000 | 0 px |
| Inicio 1440 | 1 | −6,44° | 0,968 | −26,7 px |
| Inicio 1440 | 2 | 5,86° | 0,971 | −24,3 px |
| Final 1440 | 4 | 6,44° | 0,968 | −26,7 px |
| Final 2048 | 4 | 7,66° | 0,962 | −31,7 px |
| Final 2560 | 4 | 6,13° | 0,969 | −25,4 px |
| Bordes (|d| ≥ 1) | cualquiera | ±14,00° | 0,930 | −58 px |

Las tarjetas 2 y 3 son las que cruzan el centro del viewport: llegan a 0° exactos y se enderezan. Las tarjetas 1 y 4 son los extremos del recorrido y conservan una inclinación de 6–8° al quedar completamente visibles. El texto nunca rota.

## Móvil y alturas cortas

- 390 × 844: carrusel nativo (`overflow-x: auto`, snap `x mandatory`, scrollbar sage/pine de 10 px, flechas Anterior/Siguiente de 44 px). Pasos de 328 px hasta 961; swipe CDP 0 → 328 con snap; un scroll parcial a 100 vuelve a 0.
- 1024 × 768: el umbral del encargo para el pin es alto ≥ 820 px, así que conserva el mismo carrusel. «Siguiente» avanza 451 px y se limita a 881; la cuarta tarjeta queda completa.
- Movimiento reducido y sin JS: 4 tarjetas en grid estático (2 columnas desde 640 px, 1 columna por debajo), sin pin, sin 3D, sin flechas, sin scrollbar y sin recortes. 1440: 2 × 621,6 px, alto 1272 px. 390: 1 × 343,2 px, alto 1561 px. `overflowX = 0` en ambos.

## Accesibilidad

- axe-core 4.14.1, reglas por defecto, sección en el estado del recorrido:
  - 1440: `#acompanar` 0 violaciones.
  - 390: `#acompanar` 0 violaciones.
- Página completa: se conserva la única violación preexistente `color-contrast`, fuera de la sección (`#send-title` y `.limits__close` a 1440; `.limits__close` a 390). No se agregó ninguna.
- Fotos decorativas con `alt=""`; título y texto describen la tarjeta. Flechas con `aria-label`, `aria-controls` y `disabled` en los extremos. El rail recibe `tabindex=0` solo cuando es un carrusel desplazable; en pin, reduce y sin JS queda en `-1`.
- El párrafo y el heading no rotan; el foco visible se mantiene.
- En reduce/sin JS las cuatro tarjetas quedan legibles y completas.

## Estático

| Comprobación | Resultado |
|---|---|
| `npx --yes html-validate@11.21.1 index.html legal.html` | exit 0 |
| `css-tree` 3.2.1 sobre `tokens.css`, `base.css`, `sections.css`, `motion.css` | 4/4 OK |
| `node --check scripts/main.js` | exit 0 |

## Capturas

En `docs/runs/2026-11-22-landing-guardian-ia/capturas/horizontal-scroll/`:

- Recorrido pedido: `1440x900-{inicio,centro,final}.png`, `2048x1080-{inicio,centro,final}.png`, `390x844-{inicio,centro,final}.png`.
- Extra: `1024x768-*`, `2560x1440-*`, `*-liberado.png`, `1440x900-acompanar-centrada-2.png` y `-centrada-3.png`, `390x844-acompanar-swipe.png`, `390x844-acompanar-rail-scrollbar.png`, `*-reduce-section.png`, `*-nojs-section.png`, `*-reduce-top.png`, `*-nojs-top.png`.
- Datos: `reporte.json` (medidas, mapa del cálculo, 3D, axe, fallbacks, checks) y este `RESUMEN.md`.

## Concesiones y decisiones

- **1024 × 768 no usa pin**: el propio encargo lo clasifica como «poca altura» (< 820 px). Ahí el recorrido es el carrusel nativo y la cuarta tarjeta se alcanza con «Siguiente»; queda completa al final.
- **La cuarta tarjeta no termina centrada**: el recorrido se calcula con el ancho real del track y el ancho visible, así que al final la derecha de la cuarta coincide con el borde derecho del contenido (1440: 1353,6; 2048: 1904,3; 2560: 2160,3). Centrarla exigiría ~331 px extra de recorrido a 1440, lo que rompería la relación mínima 1:1 pedida. Termina completa y con una inclinación suave de 6–8° hacia el centro.
- **El stage reserva 26svh de margen final** después de `p=1` para que la cuarta tarjeta se lea completa antes de liberar la sección. No es scroll horizontal extra: es la pausa del pin.
- **Las imágenes se priman a `eager` cuando la sección está a ~1,75 viewports** y solo en el modo pin; el HTML conserva `loading="lazy"`. Sin eso, el rail recortado retrasaba la carga de la 3.ª y 4.ª foto y aparecían vacías al empezar el recorrido.
- **El parallax de cordillera** conserva sus capas y máscaras; durante el pin se ata al progreso del recorrido. La velocidad por píxel de scroll es menor que antes porque la sección es más alta, pero el movimiento acompaña el gesto en vez de quedar diluido.
- **El scrollbar móvil** existe (10 px, sage sobre pine) pero Playwright lo oculta en las capturas generales; el detalle `390x844-acompanar-rail-scrollbar.png` se tomó con `--hide-scrollbars` desactivado.
- **El nav sin JS** sigue siendo fijo y transparente (comportamiento previo, fuera de esta sección); por eso aparece el símbolo sobre el padding superior en las capturas `nojs`. No se tocó.
- No se publicó nada.
