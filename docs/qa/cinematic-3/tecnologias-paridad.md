# Tecnologías · Una sola órbita en móvil y escritorio

La lista escalonada móvil se reemplaza por el laboratorio orbital de escritorio. Las cinco tarjetas giran en profundidad, se acercan una por una y se retiran al lanzar el trazo hacia Proceso. La consola conserva el contador, los cinco indicadores y la barra de progreso. El recorrido se revierte al volver hacia arriba.

## Alcance

- `technology-scene.ts` comparte el timeline entre ambos tamaños. En táctil, la escena permanece debajo del encabezado vía `transform` cuando cabe, sin Lenis ni captura de gestos. Si el alto no alcanza, se conserva la órbita y se ajustan los puntos de entrada y salida para mantener legibles los acercamientos.
- `technology.css` ajusta escala, encuadre y disposición del título en anchos compactos. No se modificó el material de las tarjetas, ni los nombres, ni el recorrido de escritorio. El HTML sigue ofreciendo los cinco ítems sin JavaScript.
- La nueva señal móvil se traza hasta el carril ya existente de Proceso; no cambia su coreografía. Servicios, Planes, Proceso y Diferenciadores conservan su implementación.
- Checkpoint `Temp/opencode/tucs-tecnologias-paridad-20261124-163707`: 360 archivos verificados, historial y parches, sin `.env.local`. Sin despliegue ni cambios a Firebase real.

## Verificación

- Lint, typecheck y build pasaron. Suite general: **54/54 E2E**; los tres casos nuevos pasaron dos veces cada uno (**6/6**).
- [Controles en Chrome](tecnologias-paridad/controles-chrome.json): 11 tamaños más paisaje y reflow, cinco poses reversibles, ambos temas y paridad `reduce` / `no-preference`. Axe A/AA no reportó infracciones en Tecnologías durante la pose central. También se comprobó tablet táctil a 1024 px y el encuadre de la escena con texto al 200 % a 320 y 390 px.
- [Traza comparativa](tecnologias-paridad/traza-chrome.json): escritorio mantiene la posición de inicio, la altura del banco y los 1665 px de pin a 1440 × 900. Móvil a 390 × 844 tiene 1561 px de recorrido. En esta muestra, Paint `13.25 → 12.02 ms`, Layout `5.82 → 5.36 ms` y recálculo de estilos `10.88 → 18.85 ms`. No se registraron saltos ni tareas largas en la muestra.

## Evidencia

- [Órbita móvil: cinco acercamientos, reversa y llegada a Proceso](tecnologias-paridad/orbita_tactil_reversa.webm), con gestos táctiles emulados en Chrome; no se probó en un teléfono físico.
- Misma pose de TypeScript: [móvil](tecnologias-paridad/movil.png) · [escritorio](tecnologias-paridad/escritorio.png).
