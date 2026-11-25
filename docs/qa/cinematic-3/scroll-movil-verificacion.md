# Verificación del scroll móvil corregido

Esta fue la primera corrección. El rebote de 05–07 observado después en un iPhone y el cambio a fijación nativa se documentan en [Scroll nativo y abanico móvil](scroll-nativo-05-07.md).

El diseño, el contenido, las poses y la secuencia de las escenas se conservaron. Cambió la distancia táctil entre poses y cómo se calcula la geometría. El scroll sigue siendo nativo en móvil: sin Lenis, captura de gestos ni saltos entre poses.

## Grabaciones

- [Del Hero al footer y de vuelta al inicio](scroll-movil-verificacion/home_hero_footer_y_reversa.webm), con gestos táctiles emulados a 390 × 844.
- [Proceso conserva Diseño al cambiar la altura](scroll-movil-verificacion/proceso_conserva_capitulo_al_cambiar_altura.webm). La franja gris sólo muestra el área que quedó fuera del viewport de la grabación.

## Qué cambió

- La home tiene un único coordinador de recálculos. Las variaciones de altura visual que no cambian el `100svh` del escenario no vuelven a medir los pins. Cuando sí cambia el escenario, se agrupan las mediciones y se conserva el avance relativo de la escena activa.
- Proceso sincroniza la escena, el medidor y el marcador activo incluso si ScrollTrigger reposiciona la animación sin ejecutar su callback de scroll.
- Escalera, Servicios, Tecnologías, Proceso y Diferenciadores requieren menos recorrido fijado en compacto. Mantienen las mismas poses y puntos de relevo; no cambia la distancia en escritorio.

## Caso reproducido

El [diagnóstico original](auditoria-scroll-movil.md) situó el fallo en el 43 % de Proceso (`scrollY=8678` con la geometría anterior). La repetición comienza en el mismo avance, no en el mismo número de píxeles. Con el ancho en 390 px, la altura cambia de 844 a 756 px en cuatro pasos. En la versión anterior, el avance saltaba de 43 % a 76 % y el medidor seguía en `02 / 04`. En la nueva, el avance vuelve al 43 % tras medir; la tarjeta activa sigue en Diseño y el medidor en `02 / 04`. Un gesto posterior avanza normalmente. Se pasó de cinco lotes de mutaciones de espaciadores por cada cambio a un solo lote para la secuencia de cuatro cambios.

La prueba de altura visual sin cambio de `100svh` verifica que no se modifican los espaciadores ni la posición de lectura. La prueba de orientación verifica el capítulo al pasar de un tramo fijo a uno en flujo y volver. Ambas pruebas de altura se ejecutan con `reduce` y `no-preference`.

## Recorrido y rendimiento

- A **390 × 844** el recorrido fijado bajó de **6 111 a 5 004 px** (−18 %). A **320 × 700** bajó de **5 209 a 4 287 px** (−18 %). Las dos pasadas alcanzaron el footer y volvieron al inicio sin errores JS ni recálculos de espaciadores durante el gesto.
- En dos repeticiones del cambio de altura real se midió un lote de espaciadores para los cuatro cambios y una tarea de aproximadamente **200 ms**. Antes se registraban cinco lotes por cambio y tareas de **488–720 ms**. Es una medición local de un redimensionamiento sintético, no del movimiento de la barra real.
- La prueba rápida con CPU ralentizada 4× no duplicó recálculos. Aún aparecieron intervalos de cuadro por encima de 33 ms durante el movimiento: la repetición separada registró seis y un máximo de 100 ms; la muestra anterior al cambio tenía cuatro y un máximo de 133 ms. No se concluye que aumenten los FPS sostenidos.

## Límite

El toque y el cambio de altura se emularon en Chromium/Chrome de escritorio; no se probaron en dispositivos físicos ni se reprodujo la barra real de Chrome Android o Safari iOS. La validación no implica una garantía de FPS en todos los teléfonos. En ambos móviles, queda comprobar los gestos cortos que ocultan o muestran la barra dentro de Proceso, la reversa con inercia y el giro de pantalla en un capítulo intermedio.
