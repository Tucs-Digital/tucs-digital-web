# Mobile Cinematic Experience — auditoría y storyboard

**Estado: propuesta para aprobación. No hay cambios de implementación.** Referencia: [recorrido desktop, 1440 × 900](politica_home_no-preference.webm). La comparación distingue entre composición, movimiento y continuidad: una escena sin pin puede seguir siendo cinematográfica.

## Evidencia de la línea base

[Chrome a 390 × 844 con entrada táctil emulada](mobile_auditoria_tactil_390.webm) (23,48 s). Recorrido desde `/` hasta el footer y vuelta con gestos más rápidos; también se tocó una opción del brief y se abrió y cerró una pregunta del FAQ, sin enviar nada. Los eventos táctiles se enviaron a Chrome vía CDP; no son scroll programático por posición ni una grabación de un teléfono físico.

- **360 × 800, 390 × 844, 430 × 932 y 768 × 1024:** recorrido táctil hasta el footer, con gestos rápidos de ida y vuelta, sin pins ni desborde del documento. La Escalera mide 16 px en los cuatro viewports. A 390 px, Vacío TUCS dispone de un encuadre de 246 px.
- **Escritorio 1440 × 900:** cinco pins activos y Escalera de 827 px. El documento mide 1425 px útiles, iguales a su ancho de contenido: los 15 px restantes corresponden al scrollbar vertical.
- Se grabó el recorrido completo a 390 px; los demás tamaños se comprobaron sin guardar video en esta fase. Quedan para Build las grabaciones comparables por tamaño y la comprobación en teléfono real, si hay uno disponible.

## Diagnóstico y prioridad

1. **Pérdida crítica:** la Escalera retiene su timeline, pero los paneles sólo se ven en una franja de `1rem`. Proceso sustituye su cámara de cuatro capítulos por una barra, resaltado e iconos. Diferenciadores no monta su escena compacta y ofrece tres bloques estáticos. Recomiendo empezar Build por **la Escalera**, porque pierde el gesto que presenta toda la experiencia y el alcance se puede aislar sin retocar Hero ni Vacío TUCS.
2. **Pérdida alta:** Servicios conserva un pequeño giro de entrada por tarjeta, pero no hay relevo con la saliente. Tecnologías conserva perspectiva individual y título animado, pero no la órbita compartida ni su enlace a Proceso. Planes sí tiene perspectivas por modalidad, pero se pierde la lectura de una máquina que conecta las tres.
3. **Identidad conservada, encuadre por mejorar:** Hero, Vacío TUCS, FAQ y Contacto/footer mantienen animación. El Archivo vacío no tiene galería en ningún viewport; no contabilizarlo como regresión móvil.

## Storyboard por escena

### Hero y Escalera — «El obturador vertical»
- **Hoy:** el Hero mantiene SplitText y flotación, pero el portátil pierde yaw durante el scrub móvil. En escritorio, cinco paños ocupan todo el encuadre; en móvil sólo dibujan el borde inferior de Estudio.
- **Entrada → protagonista → salida:** conservar la revelación y los CTA. En una ventana propia dentro del flujo, el portátil inclina su plano alejándose del texto. Cinco paños violetas ascienden a distinta profundidad y casan en una única exposición vertical; al retirarse por el borde superior dejan ver la boca del Vacío. Puntero y lectura fuera de las máscaras. **Primera implementación: sólo la ventana de los cinco paneles**, usando el Hero y Vacío existentes como referencias, no modificándolos.

### 01 · Vacío TUCS — «Cruzar el hueco»
- **Hoy:** conserva alineación y avance 3D; en móvil el escenario va debajo del texto y dura menos tiempo visible. No es una imagen estática.
- **Entrada → protagonista → salida:** tomar la luz del último paño. Aplazar el avance de cámara hasta que se vea la boca completa; los dos cuerpos se alinean y el canal sostiene su silueta. La mejilla cercana pasa primero por paralaje y deja una salida oscura hacia Servicios. Proteger párrafo y cabecera; no cambiar materiales ni isotipo.

### 02 · Servicios — «Relevo vertical»
- **Hoy:** el pin de escritorio coordina pila, rótulo y tarjeta; el móvil presenta las cinco fichas en flujo, con `24 px` de desplazamiento y `8°` de inclinación, sin relevo compartido.
- **Entrada → protagonista → salida:** la tarjeta entrante aparece en el borde inferior y toma el plano frontal cuando la anterior retrocede y se levanta por el borde superior. Una protagonista por vez, con lectura disponible en el orden original. La última deja su base en la dirección que recoge Planes. Primero probar todo en flujo y sin duplicar CTA ni usar alturas fijas de contenido.

### 03 · Planes — «Encastre longitudinal»
- **Hoy:** giro en Y y profundidad reales por superficie; falta un soporte que se ensamble visualmente de una modalidad a otra.
- **Entrada → protagonista → salida:** un soporte oblicuo establece un eje vertical; cada superficie entra de canto, gira y se acopla al soporte desde una profundidad distinta. Precio y CTA permanecen frontales en su posición de lectura; el último tramo del soporte se orienta al Archivo. No usar el relevo de tarjetas de Servicios.

### 04 · Proyectos — «Abrir el archivo»
- **Hoy:** el estado vacío se ve como una placa editorial, sin galería ni apertura propia. No hay fichas publicadas.
- **Entrada → protagonista → salida:** el borde que entrega Planes abre una cubierta en perspectiva y revela «Archivo en preparación» como contenido, no como tarjeta de proyecto. La cubierta retrocede y deja aire antes de Tecnologías. Si hay casos autorizados en el futuro, la misma abertura presenta el listado: no se crean ejemplos ni una galería ficticia. Esta fase no autoriza implementarlo.

### 05 · Tecnologías — «Órbita meridiana»
- **Hoy:** título, señal y caras 3D activos; falta la órbita, el foco compartido y el relevo espacial hacia Proceso.
- **Entrada → protagonista → salida:** girar el espacio orbital hacia un eje casi vertical. Cada tecnología emerge del arco lejano, cruza el meridiano frontal y vuelve al plano de fondo mientras la siguiente se acerca. La última posición entrega el vector de avance a Proceso. Las cinco etiquetas siguen disponibles en DOM y en orden cronológico.

### 06 · Proceso — «Cuatro estaciones de cámara»
- **Hoy:** escritorio tiene cámara, compuertas, mapa y cuatro poses; móvil anima la vía y sus iconos, pero la narración queda como lista.
- **Entrada → protagonista → salida:** la señal entrante se convierte en un camino de perspectiva vertical. Estrategia encuadra desde arriba, Diseño abre lateralmente, Desarrollo avanza por el centro y Lanzamiento eleva la mirada. Cada cámara se asienta al entrar su bloque de lectura y deja la salida a la próxima estación. Sostener el texto frontal sin fijar toda la sección.

### 07 · Diferenciadores — «Prismas de lectura»
- **Hoy:** el abanico 3D, iluminación y enlace de escritorio no se montan en compacto.
- **Entrada → protagonista → salida:** tres caras de una misma composición se orientan sucesivamente con el scroll. Cada una pasa de canto a frontal bajo una luz que cambia de plano; no entra por debajo ni se apila como Servicios. Después de la tercera, desaparece el volumen y queda el margen limpio que recoge FAQ.

### 08 · FAQ — «Margen que se imprime»
- **Hoy:** conserva máscara de título, trazos por fila, acordeón nativo y puente hacia Contacto.
- **Entrada → protagonista → salida:** abrir el título desde un margen vertical y hacer que los trazos nazcan de la columna de índices, con tiempo para ver cada uno. La última división se pliega hacia el siguiente encuadre. No enmascarar respuestas abiertas ni capturar tap, foco o teclado.

### 09 · Contacto y footer — «Cerrar el plano»
- **Hoy:** sigue habiendo pliegue, mundo 3D y salida al footer; el formulario ya cede el movimiento al foco.
- **Entrada → protagonista → salida:** usar el último trazo de FAQ para abrir un encuadre vertical y llevar todo el movimiento a la escenografía. Al comenzar la lectura o la interacción, el brief queda frontal; al llegar al footer, se retira sólo el fondo. No tocar formulario, navegación, envío ni sus estados.

## Criterios de aceptación para cada Build

- Un solo montaje GSAP y scroll táctil nativo; ningún pin de escritorio, `preventDefault` táctil ni desplazamiento horizontal involuntario. `reduce` y `no-preference` usan la misma composición dada la misma geometría.
- Usar progreso de scroll, no acumulación de gestos. Confirmar entrada, pose intermedia claramente distinta, momento de lectura y reversa; con gesto rápido se debe distinguir el relevo mientras esté en pantalla. No retener al visitante que salta toda una escena.
- Priorizar transformaciones en capas acotadas; si se usa una máscara, mantenerla local y decorativa. Sin blur a pantalla completa ni bucles que queden trabajando fuera de escena. Para cada Build, trazar en Chrome un pase lento y otro rápido: comprobar tareas largas y recálculos de layout frente a esta línea base. No inferir rendimiento de un teléfono a partir de la emulación.
- Texto y CTA presentes una sola vez, en flujo y con contraste, tamaño y foco visibles. Verificar ampliación, contenido largo, rotación y barra del navegador; ninguna máscara decorativa intercepta foco o toque.
- Aprobar una escena por vez con video táctil comparado con escritorio, pruebas a 360 × 800, 390 × 844, 430 × 932 y 768 px, y registro separado si hay un dispositivo físico disponible.
