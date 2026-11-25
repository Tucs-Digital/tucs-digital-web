# Etapa 1 — 04 Proyectos destacados / Portfolio Gateway

Registro histórico: escena implementada y luego rechazada. Se eligió Project Index / 00 como concepto para una entrega posterior a B1; Hero 2.0 no se inició.

## Evidencia

- [Chrome escritorio: Planes → Archivo → Tecnologías → reversa](portfolio_gateway_desktop_chrome.webm), 15,48 s, viewport 1440 × 900. Rueda de Chrome vía Playwright.
- [Chrome táctil: mismo trayecto](portfolio_gateway_touch_390_chrome.webm), 22,52 s a 390 × 844. Deslizamientos nativos enviados como eventos táctiles CDP; no es una grabación de un teléfono físico.
- [Captura escritorio](portfolio_gateway_desktop_1440.png) · [captura móvil](portfolio_gateway_mobile_390.png).
- [Antes/después escritorio](portfolio_gateway_antes_despues_1440.png) · [antes/después móvil](portfolio_gateway_antes_despues_390.png). La columna anterior reproduce el marcado del Archivo guardado en el respaldo, aislado sólo en el navegador de comparación, usando el CSS base original.

En escritorio la cubierta abre lateralmente en dos planos; en móvil abre desde sus extremos verticales y descubre el plano editorial. La entrada recibe el plano de Planes en el centro de la misma ancla `.archive-plate`. La salida repliega el fondo en un plano bajo que apunta al laboratorio; no anima nodos de Tecnologías. El texto y su enlace quedan sobre una capa frontal. Ambas tomas incluyen ida lenta, reversa y segunda ida rápida.

En la toma escritorio, la profundidad CSS de cámara pasó de `−280` a `−162` y `34px`, luego regresó a `−280`. En táctil: de aproximadamente `−189` a `−109` y `34px`, y vuelta a `−190`. En Chrome, los cinco recorridos fijados a 1440 × 900 siguieron en `468 / 1260 / 1665 / 2088 / 999px`. El nuevo Archivo no añade pin en ningún tamaño. Se comprobó la geometría en los once viewports de 3.0 y `844 × 390`, en tres posiciones de Proyecto: sin desborde horizontal.

## Datos y estados

- La home de `/` sigue leyendo el documento editorial local via `getHomeSections()` de `src/lib/content/home.ts`. La entrada pública de Proyectos sigue con `works: []`; no se conectó al CMS ni a Firebase.
- **Cero:** escena completa y enlace a `/proyectos`, ruta existente. La copia y el enlace se leen sin JS.
- **Una ficha:** portada amplia, sin carrusel ni pin. **Varias:** desktop usa [Flip + scrub](https://demos.gsap.com/demo/scrubbed-bento-gallery/) para pasar de agrupación regular a bento asimétrico. Flip anima nodos exteriores en 2D; la entrada en profundidad anima caras interiores. Se carga Flip sólo en escritorio con varias fichas y se recalcula un cambio de ancho. En compacto la galería usa scroll táctil nativo con snap de proximidad y mantiene el gesto vertical. No hay rutas de detalle publicadas: no se añadieron enlaces de ficha hacia URLs inexistentes.
- Los estados poblados se verificaron renderizando el componente real con una y cuatro fichas únicamente en Playwright. Se comprobó foco, extremo de galería táctil y reversa del bento. En el estado vacío, Enter sobre el enlace abre `/proyectos`. El test a 390 px compara poses y reversa con `reduce` y `no-preference`.

## Cambios y protección

`portfolio-gateway.tsx`, `portfolio-gateway.ts` y `portfolio-gateway.css` encapsulan la escena. La home integra el componente y su módulo en lugar de la galería anterior. No se modificaron Planes, Tecnologías, las demás coreografías, la política de movimiento, Firebase, CMS, administración o Contacto. Las posiciones absolutas aguas abajo cambian por la altura editorial nueva; los recorridos fijados no.

La fila inicial de `etapa_0_viewports.csv` ahora identifica correctamente **320 × 700** como viewport configurado. `328` era el `innerWidth` de Chrome antes de corregir el desborde. Se conservaron las cifras originales y no se reabrió el trabajo visual de Etapa 0.

Respaldo `Temp/opencode/tucs-ce30-etapa1-20261121-144227`: bundle Git verificado, parches y 244 archivos comprobados con SHA-256. Lint, typecheck, build y **42/42 E2E en la corrida final**, sin reintentos. Rama `motion/proceso-revision-visual`, sin commits ni pushes. Siguiente entrega tras aprobación visual: Hero Experience 2.0.
