# Proceso de desarrollo · Cuatro capítulos también en móvil

La lista móvil se reemplaza por la cámara de escritorio. Estrategia, Diseño, Desarrollo y Lanzamiento comparten el mismo orden, profundidad, giros de cámara, compuertas y trazado. El medidor identifica el capítulo activo; al final, la ruta se abre en tres ramales que preparan la llegada a Diferenciadores.

## Alcance

- Un timeline y una estructura para móvil y escritorio. Se encuadra la tarjeta activa encima de la cámara cuando hay poco ancho. Se vuelve a medir la altura útil al girar o redimensionar; si el contenido no cabe debajo del encabezado, la misma secuencia se reproduce en flujo, sin fijar la escena. El scroll táctil no se intercepta.
- En compacto, el trazo aprobado de Tecnologías llega ahora al nodo del mapa, por el margen de lectura. El trayecto desktop sigue intacto. Diferenciadores aún no se modificó: Proceso conserva los ramales de salida de escritorio, sin adelantar el abanico móvil.
- Los cuatro pasos permanecen en el HTML en orden y con su texto completo sin JS. Con JS se mantiene la navegación al ancla y el retorno a la pose activa con Atrás.
- Checkpoint: `Temp/opencode/tucs-proceso-paridad-20261124-175017`, 367 archivos verificados, historial y parches, sin `.env.local`. Sin cambios al CMS, Firebase real, Contacto ni despliegue.

## Verificación

- Lint, typecheck y build correctos. Pruebas de navegador de Proceso y Tecnologías: **6/6** (`tests/process-chamber.spec.ts`, `tests/technology-orbit.spec.ts`); cubren la reversa, Atrás, la vista sin JavaScript y la unión del trazo con el nodo de entrada. En la primera suite general, Planes perdió una muestra intermedia de movimiento en la prueba de rueda rápida. La repetición aislada pasó **6/6** y la suite final pasó **57/57**; no se cambió la animación de Planes.
- Chrome: 11 tamaños, más paisaje y reflow, sin desborde en Proceso. También se comprobó texto al 200 % a 320 y 390 px: el texto encaja en su tarjeta y la escena no se fija. Axe A/AA no reportó infracciones en la pose central a 390 px, en claro y oscuro.
- La traza comparativa mantuvo el inicio, los **2088 px** de pin y la altura de escena de escritorio a 1440 × 900. En móvil a 390 × 844, la cámara ocupa 464 px y tiene **1958 px** de recorrido. Paint `15.16 → 19.49 ms`, Layout `4.19 → 8.74 ms` y recálculo de estilos `12.44 → 26.84 ms` durante la muestra comparativa. No registró saltos ni tareas largas en esa traza; la grabación táctil concurrente sí registró una tarea larga de 1101 ms. Son muestras de emulación, no medición en hardware móvil.

## Evidencia

- [Video: llegada desde Tecnologías, cuatro capítulos, ramales y reversa](proceso-paridad/proceso_tactil_reversa.webm), con gestos táctiles emulados en Chrome.
- Misma pose de Desarrollo: [móvil](proceso-paridad/movil.png) · [escritorio](proceso-paridad/escritorio.png).
- [Encuadres y poses](proceso-paridad/controles-chrome.json) · [Traza comparativa](proceso-paridad/traza-chrome.json).
