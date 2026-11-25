# Auditoría del scroll de la home móvil

**Conclusión: la navegación no se queda atrapada en la prueba normal, pero no se comporta de forma estable.** La sucesión de escenas fijas alarga el recorrido y, si cambia la altura del área visible, se puede reproducir un salto de capítulo sin mover el dedo, con el indicador desincronizado. No se modificó el diseño ni el código de la aplicación.

Esta página conserva el diagnóstico **anterior** a la corrección. Para el resultado de la nueva prueba, ver [verificación del scroll móvil corregido](scroll-movil-verificacion.md).

## Grabaciones

- [Home completa: del Hero al footer y vuelta rápida](auditoria-scroll-movil/home_movil.webm). Chrome a 390 × 844, gestos táctiles emulados, sin ralentizar la CPU. Se recorrió la página sin llevar el scroll a poses por programa ni esperar a que una escena quedara quieta.
- [Gestos rápidos con CPU ralentizada 4×](auditoria-scroll-movil/gesto_rapido_cpu_4x.webm). Prueba de estrés desde antes de Servicios, no una medición en un teléfono de gama baja.
- [Reproducción: cambio de altura en Proceso](auditoria-scroll-movil/cambio_altura_proceso.webm). El ancho queda en 390 px; se reduce la altura de 844 a 756 px en cuatro pasos, sin tocar el scroll, y al final se hace un gesto corto. La franja gris es el fondo de la grabación al redimensionar, no parte del sitio. Simula el cambio de altura, no la barra real de Safari o Chrome móvil.

## Hallazgos

1. **Cambio de capítulo y medidor desincronizado, reproducido dos veces.** Con `scrollY` fijo en **8678 px**, Proceso pasa de Diseño/Desarrollo a **Lanzamiento**, pero el medidor sigue en **02 / 04**. Al avanzar sólo **43 px de scroll**, se actualiza a **04 / 04**. El inicio calculado de Proceso se desplaza de **7836 a 7339 px** y su recorrido baja de **1958 a 1754 px**: no se conserva el avance relativo del capítulo al recalcular. Cada cambio de altura produjo cinco lotes observables de mutaciones de los espaciadores; las tareas largas individuales estuvieron entre **488 y 720 ms** en las dos pasadas. El código muestra llamadas independientes a `ScrollTrigger.refresh()` desde los manejadores de Servicios, Tecnologías, Proceso y Diferenciadores. En Proceso el medidor se actualiza en `onUpdate` del timeline, no explícitamente tras el refresco.
2. **La página avanza, pero pasa demasiado recorrido con una escena fija.** En 390 × 844 hay cinco tramos fijados que suman **6111 de 13 327 px de scroll (46 %)**. Sólo Proceso usa 1958 px. En 320 × 700, suman **5209 de 12 395 px (42 %)**. En ambas pruebas se llegó al footer y se volvió al inicio sin inversión inesperada del scroll ni error de JavaScript. No se observó mutación de espaciadores durante los recorridos de altura fija.
3. **Los gestos rápidos pueden atravesar varias poses antes de que se lean.** Con CPU 4× y gestos sin pausa al soltar el dedo, se observaron cuatro intervalos de `requestAnimationFrame` mayores de 33 ms mientras cambiaba la posición, con un máximo de **133 ms**. En uno de los gestos, Servicios pasó de la primera a la quinta tarjeta entre las dos lecturas de fin de gesto. Esto combina inercia y menor cadencia de actualización; no equivale a una medición de FPS de un dispositivo.

## Siguiente corrección, sin rediseño

- Unificar y agrupar los refrescos por cambio real de geometría, sin que cada escena recalcule toda la home de forma independiente.
- Conservar el avance de la escena activa al recalcular y sincronizar el contador con la pose al terminar.
- Después, ajustar la distancia durante la que se fija cada escena en móvil y validar que las poses sigan siendo legibles con gesto normal, rápido y en reversa, sin cambiar tarjetas, tipografía, materiales ni poses. Confirmar en Android Chrome y Safari iOS con sus barras reales.

**Método.** Compilación local de producción, Chrome con eventos `Input.dispatchTouchEvent`, sin modificaciones de app ni despliegue. Las mediciones de intervalo de `requestAnimationFrame` se tomaron sólo en muestras en las que se desplazó la página. Los valores de rendimiento describen esa emulación y máquina, no un teléfono físico.
