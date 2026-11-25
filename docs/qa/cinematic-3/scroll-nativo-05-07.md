# Scroll nativo y abanico móvil · Escenas 05–07

## Auditoría y corrección

En la [grabación del iPhone 15 Pro Max](../auditoria-manual/auditoria_manual.mp4), el encabezado de Tecnologías (11–13 s) y el de Proceso (19–23 s) se desplazan y vuelven mientras la escena debería estar fija. El video muestra el síntoma, no permite atribuirlo a un evento de resize concreto. Diferenciadores (24–26 s) se veía como una pila, no como el abanico de escritorio.

- En compacto, cada escenario queda fijo con `position: sticky` y tiene una distancia en flujo que se mide desde un rail estable. ScrollTrigger no mueve ni envuelve el escenario para simular el pin: sólo enlaza el progreso a las capas internas. No hay condiciones por modelo o navegador y no se añadió Lenis ni captura de gestos en móvil.
- Tecnologías conserva sus cinco acercamientos y el relevo. Proceso conserva cuatro capítulos, cámara, compuertas, medidor y salida con tres ramales. El cursor de la ruta usa puntos SVG muestreados una vez en lugar de leer geometría en cada paso.
- En la 07, el panel central y las dos alas forman una sola silueta. En el tramo de lectura, cada panel pasa completo al frente con el gesto vertical y puede recorrerse en reversa. No cambian textos, tamaño tipográfico ni escritorio. Si el contenido no cabe, sigue en flujo sin fijar la escena.

## Verificación

Se midió la posición relativa al header durante entrada, recorrido y salida: las escenas siguen los límites del rail sin invertir la dirección del scroll en los gestos táctiles emulados. Chromium, Firefox y WebKit pasaron el recorrido de rueda reversible en viewport compacto. La inyección táctil por CDP corre sólo en Chromium; la ejecución de WebKit en Windows no reemplaza una prueba en Safari de un iPhone físico. No se desplegó.

- Matriz de 15 combinaciones: Chromium, Firefox y WebKit a 320 × 700, 390 × 844, 430 × 932, 768 × 1024 y 844 × 390. Sin desborde horizontal; los tres paneles alcanzan el primer plano en anchos de teléfono y las escenas pasan a flujo en paisaje bajo.
- El ensayo de rueda usa `npm run test:e2e -- --workers=1 --browser=all tests/native-scenes.spec.ts`: cuatro pruebas aprobadas y dos omitidas deliberadamente (el gesto por CDP sólo se ejecuta en Chromium). La prueba táctil mide la trayectoria al entrar, dentro del rail y al volver desde la salida. El desplazamiento de la escena se comprueba contra el límite que impone el rail.
- Con la fuente raíz forzada al 200 %, Diferenciadores usa la alternativa en flujo y el texto cabe en los párrafos, pero la página completa todavía presenta desborde horizontal en ese ensayo. No equivale a certificar zoom/reflow de toda la home.
- [Recorrido táctil de Tecnologías a FAQ y vuelta](scroll-nativo-05-07/tecnologias_proceso_abanico_y_reversa.webm), capturado en Chrome a 390 × 844.
- La pose abierta a la misma altura de lectura: [móvil](scroll-nativo-05-07/abanico_movil.png) · [referencia de escritorio](diferenciadores-paridad/escritorio.png).
