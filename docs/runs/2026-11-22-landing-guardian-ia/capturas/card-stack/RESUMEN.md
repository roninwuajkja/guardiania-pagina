# Acompañar como mazo de tarjetas fijado

Run: `2026-11-22-landing-guardian-ia` · Fecha: 2026-12-07
Alcance: `#acompanar` deja el recorrido horizontal y pasa a un **mazo sticky de una tarjeta por paso**. La tarjeta activa se tira a la derecha, la siguiente sube desde el mazo y la cuarta queda centrada. Sin tocar hero, galería de producto, promos, señales, límites, descarga, FAQ ni legal. Sin publicar.

## Archivos

- `index.html` — el rail y las flechas se sustituyen por `__deck` / `__stack`; se conservan las cuatro tarjetas, fotos, textos, papel y `aria-label`. Cache `scroll-10`.
- `styles/sections.css` — mazo fijado, tarjeta activa, pila detrás (desplazamiento, escala, opacidad), fallback en grid y tamaño de tarjeta por viewport/alto.
- `styles/motion.css` — el parallax de cordillera se ata a `--stack-p` mientras el mazo está fijado; se retira la transición muerta del control del carrusel.
- `scripts/main.js` — medición del alto del stage, recorrido por pasos, suavizado, salida a la derecha, 3D de cada foto y fundido del texto de las tarjetas que esperan.
- `docs/runs/2026-11-22-landing-guardian-ia/capturas/card-stack/` — capturas, `reporte.json` y este resumen.

## Cómo funciona

1. El stage queda `sticky` bajo el nav con alto `100svh − nav`. El **paso** de cada tarjeta es ese alto, ≈90vh: 812 px a 1440×900, 992 a 2048×1080, 680 a 1024×768 y 780 a 390×844.
2. `travel = (4 − 1) × paso` (2436 / 2976 / 2040 / 2340 px). Al entrar en el pin, `p = clamp((scrollY − (sectionTop − nav)) / travel, 0, 1)`; el mazo avanza **una tarjeta por paso**.
3. Después de `p=1` la sección reserva `30svh` de espera para leer la cuarta antes de liberarse.
4. El progreso se suaviza con `u = t − 0.55·sin(2πt)/(2π)` (`t = p·3`): cada tarjeta se queda más tiempo cerca del centro y el cruce ocurre a mitad del paso.
5. La tarjeta que sale se tira a la derecha con `translateX = easeOut(exit) × max(72vw, anchoTarjeta + 32px)`, `scale 1 → 0.97` y opacidad a 0 desde el 40 % de la salida.
6. La siguiente espera **detrás y debajo**: `translateY +24px` por nivel, `scale 1 − 0.025` por nivel, papel a opacidad 1 / 0.76 / 0.52 y texto atenuado. Sube al centro al avanzar el paso.
7. Solo la foto recibe 3D: `perspective(1000px) rotateY(-6°→0°→+10°)` y `translateZ` de −18 a −30 px. **El texto no rota**: la tarjeta entera se traslada/escala, el cuerpo y el heading conservan `transform: none`.
8. La cordillera mantiene sus capas y máscaras; en el pin su traslación va de `+depth` a `−depth` con `--stack-p`.

## Medidas

| Viewport | Stage | Paso | Recorrido | Espera | Sección | Tarjeta activa |
|---|---:|---:|---:|---:|---:|---|
| 1440 × 900 | 812 px | 812 px (90,2vh) | 2436 px | 270 px | 3518 px | 630 × 450,7 px |
| 2048 × 1080 | 992 px | 992 px (91,9vh) | 2976 px | 324 px | 4292 px | 756 × 523,8 px |
| 1024 × 768 | 680 px | 680 px (88,5vh) | 2040 px | 230,4 px | 2950,4 px | 460,8 × 368,4 px |
| 390 × 844 | 780 px | 780 px (92,4vh) | 2340 px | 253,2 px | 3373,2 px | 343,2 × 299,6 px |
| 2560 × 1440 (extra) | 1352 px | 1352 px (93,9vh) | 4056 px | 432 px | 5840 px | 760 × 526 px |

- El stage queda en `top: 88px` (64 en móvil) durante todo el pin; después de la espera se libera y sigue el flujo de la página.
- `sectionHeight = stageHeight + travel + 30svh` en los cinco casos.
- 0 overflow horizontal, 0 errores de consola y 0 requests fallidos en los cinco viewports.

## Transformaciones

| Estado | `translateY` | `scale` | Opacidad papel | Texto | Foto |
|---|---:|---:|---:|---:|---|
| Activa | 0 | 1 | 1 | 1 | 0°, `translateZ 0` |
| Siguiente (d=1) | +24 px | 0,975 | 1 | 0 → 1 cuando sube | −6°, −18 px |
| Tercera (d=2) | +48 px | 0,950 | 0,76 | 0 | −6°, −18 px |
| Cuarta (d=3) | +72 px | 0,925 | 0,52 | 0 | −6°, −18 px |
| Salida (exit 0,5) | 0 | 0,985 | 0,817 | 1 | +5°, −15 px |
| Salida (exit 1) | 0 | 0,970 | 0 | 1 hasta desvanecerse | +10°, −30 px |

- La tarjeta que espera muestra solo papel: su cuerpo tiene opacidad 0 y recupera 1 entre `d=1` y `d=0,5`, así que el texto aparece cuando la tarjeta ya está subiendo y no se cuela por las pestañas del mazo.
- En el centro exacto: `centerOffset = 0`, `transform: matrix(1, 0, 0, 1, 0, 0)`, foto `0°`, `translateZ 0`.
- En 1440 y 2048 la salida a mitad del paso llega a 54vw; el máximo es 72vw. En 390 el máximo es 375 px (≈96vw) porque la tarjeta mide 88vw y debe alcanzar a despejarse; a mitad del paso va por 72vw.
- Cuarta tarjeta al final: centro en 720 / 1024 / 512 / 195 / 1280 px según viewport, **completamente recta y centrada**, sin giro residual.
- Texto: `transform: none` en el cuerpo de las cuatro tarjetas y en el heading en todos los stops.

## Responsive y fallback

- El mazo se activa con **alto ≥ 740 px**, en cualquier ancho. Por eso 1024×768 y 390×844 usan el mismo mazo de una tarjeta y avanzan con scroll vertical, sin flechas ni barra horizontal.
- Con altura menor a 740 px, movimiento reducido o sin JS, la sección es el **grid estático de las cuatro tarjetas**: 2 columnas desde 640 px, 1 columna por debajo.
- Reduced 1440: 2 × 621,6 px, sección 1268 px, cuatro tarjetas completas, sin transforms, sin pin, `overflowX = 0`. Reduced 390: 1 × 343,2 px, sección 1557 px, cuatro completas.
- Sin JS: mismas medidas y grid; sin pin, sin giros y sin recortes.
- El texto de la sección sigue diciendo «Cuatro momentos…»; el `aria-label` del mazo es «Cuatro momentos para acompañar».

## Accesibilidad

- axe-core 4.14.1, reglas por defecto:
  - `#acompanar` **0 violaciones** a 1440 y 390.
  - Página completa: se conserva la única violación preexistente `color-contrast` (2 nodos, `#send-title` y `.limits__close`), fuera de la sección. No se añadió ninguna regla ni target de `#acompanar`.
- Las cuatro tarjetas permanecen en el DOM y en el orden de lectura; no hay controles muertos. Fotos decorativas con `alt=""`; títulos y textos describen cada tarjeta.
- Los headings no se rotan; el texto se mueve con la tarjeta pero no gira.

## Estático

| Comprobación | Resultado |
|---|---|
| `npx --yes html-validate@11.21.1 index.html legal.html` | exit 0 |
| `css-tree` 3.2.1 sobre `tokens.css`, `base.css`, `sections.css`, `motion.css` | 4/4 OK |
| `node --check scripts/main.js` | exit 0 |

## Capturas

En `docs/runs/2026-11-22-landing-guardian-ia/capturas/card-stack/`:

- Pedidas: `1440x900-{inicio,transicion,final}.png`, `2048x1080-{inicio,transicion,final}.png`, `390x844-{inicio,transicion,final}.png`.
- Pasos completos: `*-paso-2.png`, `*-paso-3.png` y `*-liberado.png`.
- Extra: `1024x768-*` y `2560x1440-{inicio,transicion,final}.png`.
- Fallback: `*-reduce-section.png`, `*-nojs-section.png`, `*-reduce-top.png`, `*-nojs-top.png`.
- Datos: `reporte.json` (mapeo, medidas, stops, 2560 extra, axe, fallbacks, checks) y este `RESUMEN.md`.

## Concesiones

- **El giro de 6–10° va en la foto, no en el papel.** El encargo pide a la vez «un giro suave» y «el texto no rota»; se resuelve con la tarjeta trasladándose/escalando/fundiendo y la foto girando en 3D. El texto se mueve con la tarjeta y queda recto.
- **La tarjeta activa no está en el centro geométrico del viewport**, sino centrada en el deck bajo el heading. Subirla más la haría chocar con el heading o con las pestañas del mazo; el centro horizontal y el centrado en el deck sí son exactos, y la cuarta termina sin giro.
- **En 390 la salida alcanza ~96vw**: la tarjeta mide 88vw y, con el recorrido indicado de 60–80vw, no llegaría a despejarse. A mitad del paso sigue en 72vw; el máximo solo se usa al final, cuando ya está desvaneciéndose.
- **A mitad de transición en 390** la tarjeta saliente todavía cubre ~60 px del borde derecho de la entrante; el título de la entrante queda libre y su párrafo se lee completo al terminar el paso. En 1440/2048 la saliente ya está fuera del área de la entrante a mitad del paso.
- **Sin flechas ni scroll horizontal**: el carrusel anterior se retiró por completo. En alturas menores a 740 px se muestra el grid estático, no una fila de cuatro tarjetas.
- **La sección es más alta a propósito**: 3518 px a 1440×900 (frente a 2282 del recorrido horizontal anterior) para que cada tarjeta tenga ~90vh de scroll. Es el coste de bajar la velocidad.
- **Las imágenes se priman a `eager` al acercarse la sección** (~1,75 viewports) para que las tarjetas de detrás no aparezcan en blanco; el HTML conserva `loading="lazy"`.
- La violación `color-contrast` de la página completa es preexistente y queda fuera de `#acompanar`; no se tocaron límites ni legal para corregirla.
- No se publicó nada.
