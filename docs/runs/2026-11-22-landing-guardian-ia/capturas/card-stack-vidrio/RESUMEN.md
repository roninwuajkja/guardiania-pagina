# Mazo con espera inicial y tarjetas de vidrio

Run: `2026-11-22-landing-guardian-ia` · Fecha: 2026-12-07
Alcance: `#acompanar` retiene la primera tarjeta ~65svh antes de la primera salida y cambia el contenedor de papel por vidrio pine. Se mantienen el mazo, las cuatro tarjetas, la salida a la derecha, el 3D de la foto y la cuarta centrada. Sin tocar otras secciones. Sin publicar.

## Archivos

- `index.html` — sin cambios de estructura ni copy; cache `scroll-11`.
- `styles/sections.css` — altura del pin con `--stack-lead`; tarjeta de vidrio, borde sage, sombra, texto paper/sage-100 y fallback pine.
- `styles/motion.css` — sin cambios en esta iteración (el parallax sigue atado a `--stack-p`).
- `scripts/main.js` — `lead = round(stageHeight × 0.72)`, var `--stack-lead`, mapeo `p = clamp((raw − lead) / travel, 0, 1)`. Las transformaciones del mazo no cambian.
- `docs/runs/2026-11-22-landing-guardian-ia/capturas/card-stack-vidrio/` — capturas, contraste, `reporte.json` y este resumen.

## Espera inicial

- La primera tarjeta queda centrada y quieta durante **585 / 714 / 490 / 562 px** según viewport: **65,0 / 66,1 / 63,8 / 66,6svh**. El objetivo era 60–70svh; se calcula como `0,72 × alto del stage` para que no dependa de la barra del navegador en móvil.
- La sección crece exactamente lo que crece la espera: `section = stage + lead + travel + 30svh`. No se tocó el paso por tarjeta ni la mecánica de salida.
- Comprobación de la compuerta: justo antes de terminar la espera `p = 0.0000`; 24 px después de terminarla `p = 0.0099 / 0.0080 / 0.0118 / 0.0104`. La primera salida empieza después del lead.
- La espera final de la cuarta sigue en `30svh` (270 / 324 / 230,4 / 253,2 px).

| Viewport | Stage | Lead | Lead svh | Paso | Recorrido | Espera final | Sección | Tarjeta |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| 1440 × 900 | 812 | 585 | 65,0 | 812 | 2436 | 270 | 4103 | 630 × 450,7 |
| 2048 × 1080 | 992 | 714 | 66,1 | 992 | 2976 | 324 | 5006 | 756 × 523,8 |
| 1024 × 768 | 680 | 490 | 63,8 | 680 | 2040 | 230,4 | 3440,4 | 460,8 × 368,4 |
| 390 × 844 | 780 | 562 | 66,6 | 780 | 2340 | 253,2 | 3935,2 | 343,2 × 299,6 |

## Transformaciones (sin cambios)

| Estado | Y | Escala | Papel / texto | Foto |
|---|---:|---:|---:|---|
| Activa | 0 | 1 | 1 / 1 | 0° |
| Siguiente (d=1) | +24 | 0,975 | 1 / 0→1 al subir | −6° |
| Tercera (d=2) | +48 | 0,950 | 0,76 / 0 | −6° |
| Cuarta (d=3) | +72 | 0,925 | 0,52 / 0 | −6° |
| Salida 50 % | 54vw | 0,985 | 0,817 / 1 | +5° |
| Salida total | max(72vw, ancho+32) | 0,970 | 0 / 1 | +10° |

- La cuarta termina con `centerOffset = 0`, `matrix(1,0,0,1,0,0)` y foto `0°`.
- El texto no rota: cuerpo y heading conservan `transform: none`.

## Contenedor de vidrio

- `background: color-mix(in srgb, var(--pine-950) 72%, transparent)`.
- `backdrop-filter: blur(18px) saturate(1.2)` (con `-webkit-` para Safari) bajo `@supports (backdrop-filter: blur(1px))`.
- Borde `color-mix(sage-300 30%, transparent)`; radio actual (20 px a 1440, 8 px a 390); sombra `--shadow-card`.
- Título `--paper` (`rgb(238,242,237)`); párrafo `--sage-100` (`rgb(226,236,229)`). La foto conserva su radio y suma un hairline sage al 22 %.
- **Fallback**: `color(srgb 0.043 0.141 0.118 / 0.94)` (pine-900 casi opaco) y `backdrop-filter: none`; nunca una tarjeta blanca. Probado inyectando el fallback: `1440x900-acompanar-fallback-vidrio.png`.
- Reduced y sin JS usan el mismo contenedor de vidrio/fallback en el grid de cuatro tarjetas.

## Contraste medido

Se ocultó el texto de la tarjeta activa y se muestreó el fondo de vidrio renderizado en la espera de 1440. El peor píxel del área de texto es la referencia conservadora.

| Texto | Fondo medio | Fondo peor | Contraste medio | Contraste peor |
|---|---:|---:|---:|---:|
| Título `--paper` | L 0,0114 | L 0,0188 | **15,12:1** | **13,48:1** |
| Párrafo `--sage-100` | L 0,0092 | L 0,0107 | **14,67:1** | **14,30:1** |

- Grid reduced, primera fila: título `--paper` 15,13:1 peor; párrafo `--sage-100` 14,15:1 peor.
- Todo supera AA (4,5:1) y AAA (7:1). Archivos: `contraste.json`, `contraste-reduce.json`, `1440x900-contraste-fondo.png`, `1440x900-reduce-contraste-fondo.png`.

## Responsive y fallback

- El mazo sigue activo con alto ≥ 740 px, en cualquier ancho; 1024×768 y 390×844 lo usan y avanzan con scroll vertical.
- Reduced 1440: grid 2 × 621,6, sección 1268, cuatro tarjetas de vidrio, sin pin ni transforms, `overflowX = 0`. Reduced 390: 1 × 343,2, sección 1557.
- Sin JS: mismo grid de vidrio, sin pin ni recortes.
- 0 overflow, 0 errores de consola y 0 requests fallidos en los cuatro viewports.

## Accesibilidad

- axe-core 4.14.1, reglas por defecto: `#acompanar` **0 violaciones** a 1440 y 390.
- Página completa: se conserva la única violación preexistente `color-contrast` (2 nodos, `#send-title` y `.limits__close`), fuera de la sección.
- Copy y fotos intactos; fotos decorativas con `alt=""`; headings en orden; sin controles nuevos.

## Estático

| Comprobación | Resultado |
|---|---|
| `npx --yes html-validate@11.21.1 index.html legal.html` | exit 0 |
| `css-tree` 3.2.1 sobre `tokens.css`, `base.css`, `sections.css`, `motion.css` | 4/4 OK |
| `node --check scripts/main.js` | exit 0 |

## Capturas

En `docs/runs/2026-11-22-landing-guardian-ia/capturas/card-stack-vidrio/`:

- Pedidas: `1440x900-{espera,transicion,final}.png`, `2048x1080-{espera,transicion,final}.png`, `390x844-{espera,transicion,final}.png`.
- Extras: `*-inicio.png`, `*-paso-2.png`, `*-paso-3.png`, `*-liberado.png`, `1024x768-*`.
- Vidrio: `1440x900-acompanar-fallback-vidrio.png`, fondos de contraste.
- Fallback: `*-reduce-section.png`, `*-nojs-section.png`, `*-reduce-top.png`, `*-nojs-top.png`.
- Datos: `reporte.json` (lead, alturas, stops, compuerta, glass, contraste, axe, fallbacks, checks), `contraste.json`, `contraste-reduce.json` y este `RESUMEN.md`.

## Concesiones

- El lead se calcula relativo al stage (0,72) para sobrevivir a la barra del navegador; da 63,8–66,6svh, dentro del rango pedido, no un 65svh exacto en todos los viewports.
- El tinte pine al 72 % es más opaco que un vidrio decorativo para asegurar AA sobre la cordillera; el efecto de blur se nota sobre todo en el margen de la foto y en los bordes. El fallback al 94 % es deliberadamente casi opaco.
- El párrafo usa `--sage-100` en vez de `--muted` para no depender del fondo más claro; la jerarquía sigue en tamaño y peso.
- `backdrop-filter` en cuatro tarjetas es coste GPU; son cuatro nodos dentro de una sección aislada y hay fallback. No se aplica en el resto de la página.
- La tarjeta sigue centrada en el deck bajo el heading, no en el centro geométrico del viewport; subirla chocaría con el heading o con las pestañas del mazo.
- No se tocaron copy, fotos, hero, galería, promos, signals, limits, descarga, FAQ ni legal. No se publicó nada.
