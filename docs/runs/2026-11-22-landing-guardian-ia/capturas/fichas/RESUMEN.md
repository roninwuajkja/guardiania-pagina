# Cuatro fichas de la guardia — `#producto`

Run: `2026-11-22-landing-guardian-ia` · Fecha: 2026-12-03
Alcance: solo el contenido visual de los cuatro frames de «Así se ve la guardia». Se conservan el scroll fijado, el crossfade, el contador 01–04, el riel, los cuatro pies, el título, el subtítulo y `DEMO · DATOS SINTÉTICOS`.

## Concepto

Se retiraron las cuatro ilustraciones SVG abstractas de la secuencia (`panel`, `alerts`, `pairing`, `agent`) y se sustituyeron por **cuatro fichas de producto en HTML/CSS**: hojas de papel verde niebla sobre el escenario pine, con cabecera numerada, cuerpo editorial y pie. No son capturas ni chrome de navegador o teléfono; no hay nombres, datos reales ni estados de desarrollo.

El escenario `.sequence__art` es ahora un contenedor `aria-hidden="true"` con `container-type: inline-size`. La ficha escala con `cqi` y `clamp`; no contiene botones, inputs ni enlaces. El pie de cada frame sigue siendo el contenido accesible.

| # | Ficha | Composición |
|---|---|---|
| 01 | Panel del tutor | Métrica `2 h 14 min`, tres filas (`SEÑALES 4`, `EQUIPOS 2`, `TEXTO ENVIADO 0`) y sparkline de 7 barras sage. |
| 02 | Alerta | Franja ámbar, chip `SEVERIDAD MEDIA`, regla `NOCTURNO`, evidencia `23:40 · 3 noches · sin texto` y siguiente paso `Conversar hoy`. |
| 03 | Vínculo | Tiles `TUTOR` / `MENOR` con checks, conector punteado, QR decorativo, código `482 190` y fila de estado `Vínculo activo` / `Revocable`. |
| 04 | Agente del menor | Permisos con toggles visuales (ON / ON / OFF), `Última sincronización · 20:41` y pill fantasma `Desvincular`. |

## Medidas

| Viewport | Escenario | Ficha (interior) | Cuerpo | Pie | Solape arte↔pie |
|---|---|---|---:|---:|---:|
| 1440 × 900 | 560 × 420 | 558 × 418 | 314 | 420 × 176,8 | 0 |
| 1366 × 768 | 442,6 × 332 | 441 × 330 | 247 | 420 × 172 | 0 |
| 1024 × 768 | 442,6 × 332 | 441 × 330 | 247 | 348,2 × 117,4 | 0 |
| 768 × 900 | 340,6 × 255,5 | 339 × 253 | 186 | 307,2 × 137,3 | 0 |
| 390 × 844 | 324 × 356,4 | 322 × 354 | 290 | 324 × 142,6 | 0 |
| 2560 × 1440 | 560 × 420 | 558 × 418 | 314 | 420 × 177,9 | 0 |

- El escenario conserva 4:3 y un máximo de 560 × 420 en escritorio. En móvil usa 4:4.4 (324 × 356,4) para que la ficha respire sin convertirse en un teléfono.
- En las cuatro fichas de los seis viewports: `scrollWidth/scrollHeight = clientWidth/clientHeight`, 0 hijos fuera de la caja y 0 solape ficha↔pie, título↔arte y cabecera↔arte.
- Contador y riel sincronizados (01–04) en 1440, 1366, 1024 y 768; ocultos en móvil y reduced como antes. Un solo frame activo y los inactivos con `aria-hidden` + `inert`.
- 0 overflow horizontal, 0 errores de consola y 0 requests fallidos en todos los contextos.

### Ficha 03 — fila de estado

La fila `Vínculo activo` / `Revocable` queda dentro del cuerpo, sobre el footer y separada por un hairline `--card-line`. Es un `div` con dos `span` y un punto sage; no es interactiva. Tipografía mono de 8–9 px: izquierda en `--ink-2`, derecha en `--pine-600`.

| Viewport | Fila (ancho × alto) | Sobre el borde del footer | Fuente | Solape con tiles/QR |
|---|---:|---:|---:|---:|
| 1440 × 900 | 497,5 × 26,2 px | 23,6 px | 8,68 px | 0 |
| 768 × 900 | 301,8 × 20 px | 14,3 px | 8 px | 0 |
| 390 × 844 | 287 × 19,6 px | 13,6 px | 8 px | 0 |

La fila no desborda el cuerpo (`scrollHeight = clientHeight`) ni la ficha; a 768 los tiles y el QR conservan su tamaño, el conjunto superior queda centrado y el gap de fila se ajustó a 2,8cqi para que la fila de estado quede cerca del bloque sin recortes. El resto de las fichas no cambió.

## Contraste

| Par | Ratio | Uso |
|---|---:|---|
| `--ink` / `--card-bg` | 14,37:1 | Métricas, reglas y valores |
| `--ink-2` / `--card-bg` | 8,12:1 | Notas, evidencias y pies |
| `--pine-700` / `--card-bg` | 8,54:1 | Kickers, labels y checks |
| `--pine-600` / `--card-bg` | 6,24:1 | Toggles, checks y acentos |
| `--amber` / `--card-bg` | 4,60:1 | Chip de severidad (AA texto normal) |
| `--sage-500` / `--card-bg` | 3,14:1 | Barras (gráfico decorativo, ≥3:1) |
| `--card-bg` / `--pine-950` | 15,17:1 | Hoja sobre el escenario |

## Estados

- **Movimiento reducido (1440 y 390):** cuatro frames en flujo, `opacity: 1`, `position: relative`, arte 558 × 418,5 y 324 × 356,4; sin recortes y con el pie visible.
- **Sin JavaScript (1440 y 390):** las cuatro fichas apiladas, `opacity: 1`, loader oculto, `DEMO` visible y sin overflow.
- **Axe-core 4.14.1, reglas por defecto:** 0 violaciones en home y `legal.html` a 1440 y 390 (medido tras fijar los reveals).
- **Estático:** `html-validate` 11.21.1 exit 0; `css-tree` 3.2.1 4/4; `node --check scripts/main.js` exit 0.

## Concesiones

- **Tablet 640–1023:** el ancho del escenario se limita con `100vw - edge*2 - 40vw - 28px`; a 768 queda en 340,6 px para dejar 28 px entre la ficha y el pie. Sin ese límite, el pie de 307 px se metía bajo el papel. La ficha es más pequeña que a 1024/1366 (442,6), pero el contenido no se recorta.
- **Reduced / sin JS:** los frames apilados se limitan a 592 px y se centran para conservar la proporción de escritorio de la ficha (558 px interiores). A ancho completo, una hoja 4:3 de 1408 px quedaría sobredimensionada y vacía.
- **A 1024/1366** el escenario mide 442,6 px, no 460: la altura disponible de 332 px y la proporción 4:3 fijan ese ancho. La ficha escala sin cortes y el pie conserva su espacio.
- **Móvil:** el contador y el riel siguen ocultos; el orden lo dan las cuatro tarjetas y el rótulo `DEMO` aparece al final. Es el comportamiento previo, no una regresión.
- **Ficha 02:** el aire entre la evidencia y `Siguiente paso` es intencional; el siguiente paso queda anclado al pie del cuerpo.
- **Ficha 04:** las filas de permisos crecen con el cuerpo (`flex: 1`) para que la ficha no quede hueca en móvil ni en reduced.

## Capturas

En `docs/runs/2026-11-22-landing-guardian-ia/capturas/fichas/`:

- `1440x900-ficha-01…04.png` y `390x844-ficha-01…04.png`: las cuatro fichas.
- `1440x900-producto-01…04.png` y `390x844-producto-01…04.png`: composición completa por frame.
- `1366x768`, `1024x768`, `768x900` y `2560x1440`: fichas 01 y 03 + composición.
- `1440x900-reduced-*`, `390x844-reduced-*`, `1440x900-nojs-*`, `390x844-nojs-*`: fichas y página completa en reducido y sin JS.
- `reporte.json`: medidas por viewport, estados, axe y lista de capturas.

No se publicó nada. Los SVG de `assets/art/` siguen en el hero y las promos; solo dejaron de usarse en la secuencia.
