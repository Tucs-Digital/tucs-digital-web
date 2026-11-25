# Cinematic Experience 2.0 — Tecnologías

[Antes, grabado antes de editar](tecnologias_referencia_previa.webm) (13,32 s) · [Después: cinco acercamientos, salida y reversa](tecnologias_orbita_proceso_chrome.webm) (28,24 s). Ambos en Chrome instalado con ventana, viewport de 1424 × 805, salida de 1152 × 720 y entrada de rueda. Se conservó la preferencia del sistema; no se emuló movimiento. La captura nueva pasa por las cinco caras frontales aproximadamente entre 8 y 15 s, entrega la línea a Estrategia hacia 17 s y vuelve por las cinco en orden inverso. Las grabaciones muestran el mismo tramo con ritmos de rueda distintos, no fotogramas sincronizados.

La sección pasó de fila editorial a una órbita en perspectiva: máscara por líneas en el título, retícula espacial, cinco acercamientos con giro y profundidad, y una línea SVG que alcanza el primer nodo del Proceso existente. A 1424 × 805 el recorrido mide 1489 px. Escalera y Servicios conservaron sus recorridos (419 y 1159 px en ese viewport); el pin de Tecnología empieza después de Servicios. A 390 × 844 se comprobó el recorrido vertical táctil sin desplazamiento horizontal.

`technology-scene.ts` controla cámara, giro y progreso; el puntero sólo inclina las caras internas y desplaza la luz. El trazo de entrega arranca después de liberar el pin. `TechnologyLab` conserva herramientas, marcas, nombres y descripciones en una lista semántica. Sin JavaScript esa lista sigue visible. No se reescribieron las escenas previas ni la timeline de Proceso.

## Revisión visual de Proceso

[Versión base de Proceso](proceso_base_chrome.webm) (34,16 s) · [Versión refinada: Tecnologías → Proceso → reversa](tecnologias_proceso_revision_chrome.webm) (35,48 s). Ambas se grabaron con rueda en Chrome instalado, viewport de 1424 × 805 y video de 1152 × 720. La toma refinada muestra los cuatro capítulos entre ~12 y 18 s, el cierre cerca de 20 s y el recorrido inverso a continuación.

En la referencia aprobada de Tecnologías, la línea termina en el primer icono de una fila. En la versión base de Proceso ya había capítulos en 3D, pero el dibujo de la trayectoria esperaba a que empezara el pin. En la revisión el trazo avanza dentro de Proceso antes de fijarlo, sin mover el punto de unión ni modificar la órbita. Comparados los fotogramas, los planos tardan más en cruzarse, alternan el lado y la altura de entrada, y tienen una pausa de lectura más clara. Lanzamiento se aleja mientras el trazo se abre en tres ramales.

El pin de Proceso pasó de ~1570 a ~1868 px en ese viewport; el de Tecnologías sigue en 1489 px. La E2E comprueba la unión a menos de 3 px, el avance del trazo antes del pin, su reversibilidad, la profundidad y la ausencia de pins simultáneos. Diferenciadores queda intacto.

### Iteración final de cámara

[Nueva toma: cámara 3D y apertura de tres planos](tecnologias_proceso_camara_3d_chrome.webm) (35,20 s). Mismo Chrome, viewport, resolución, recorrido de rueda y pausas que en la revisión anterior. En ~0:12–0:18 se ven Estrategia, el giro de Diseño, el avance de Desarrollo y la expansión de Lanzamiento; cerca de 0:19 los ramales levantan tres planos. La vuelta completa empieza cerca de 0:20.

La comparación de fotogramas con la [revisión anterior](tecnologias_proceso_revision_chrome.webm) muestra el cambio de escala y orientación de la retícula y los marcos, independiente de las posiciones legibles de las tarjetas. Tecnologías conserva la misma geometría y recorrido; la conexión SVG sigue anclada en su entrada. Los tres planos pertenecen a Proceso y no alteran la sección Diferenciadores.

## Diferenciadores — Tríptico

[Chrome: cierre de Proceso, tríptico, FAQ y reversa](proceso_diferenciadores_triptico_chrome.webm), 23,52 s. Viewport 1424 × 805, video 1152 × 720. Los ramales se ven entre ~0:04 y 0:06; el abanico y la interacción del cursor, entre ~0:07 y 0:11; la salida editorial hacia FAQ, entre ~0:12 y 0:14. Luego se vuelve hasta Lanzamiento.

En la [home base](../home-motion/home_completa_hero_a_footer.webm), hacia 0:17–0:18, Diferenciadores era una fila plana en flujo. En la nueva escena los tres planos se cruzan desde distintos ejes y se abren juntos, con el plano central más cerca y los laterales en ángulos opuestos. Durante la pausa de lectura, luz e inclinación responden al cursor. Al salir, los planos retroceden y dejan tres líneas que anticipan la FAQ. En móvil el mismo contenido queda en flujo, sin pin.

La transición calcula el inicio de los tres trazos a partir de los extremos del SVG de Proceso, sin cambiar esa escena. A 1424 × 805 el pin del tríptico mide ~894 px y comienza después de liberar Proceso. La regresión E2E comprueba la unión geométrica de los ramales, el abanico, la luz, el cierre, la reversa y la vista compacta.

## FAQ — Antes de empezar

[Chrome: Diferenciadores → FAQ → Contacto y reversa](diferenciadores_faq_contacto_chrome.webm), 20,08 s. Viewport 1424 × 805; video 1152 × 720. Alrededor de 0:04–0:06 entran el título y las reglas; entre 0:06 y 0:09 se abre una respuesta con el mouse y se cambia de pregunta por teclado. La franja violeta se abre hacia Contacto entre 0:10 y 0:14; después se vuelve con la rueda al tríptico.

El título se revela por palabras y cada renglón dibuja su propia regla según su posición. El scroll no toca el estado de los cuatro `<details>`: mouse, Enter y Espacio mantienen la interacción nativa, Tab conserva el foco y sólo hay una respuesta abierta a la vez. No hay pin; sin JavaScript el acordeón sigue funcionando. En Chrome táctil se comprobó el ancho de 390 px con y sin preferencia de movimiento reducido. La franja final pertenece a FAQ y no cambia Contacto ni su formulario.

## Contacto y footer — Cierre orbital

[Chrome: FAQ → Contacto → footer → reversa](faq_contacto_footer_final_chrome.webm), 22,48 s. Viewport 1424 × 805; video 1152 × 720. Entre 0:04 y 0:08 la franja abre una máscara de pantalla y un volumen orbital. Entre 0:08 y 0:12 se usa el brief con teclado; se comprobó la descarga y el contenido del `.txt`. Cerca de 0:13 se retira la cortina al llegar al footer y después se vuelve con la rueda a FAQ.

En la [versión anterior](diferenciadores_faq_contacto_chrome.webm), a ~0:12–0:14, la franja terminaba en una composición convencional. Ahora la línea se prolonga en el borde de una apertura, la retícula y los anillos giran en profundidad bajo un eco tipográfico del título, y el formulario se endereza desde lejos. El cierre retrae la atmósfera y la cortina desde Contacto: el footer compartido conserva el mismo marcado y no se anima en otras rutas.

Se mantuvo `Brief` intacto y no se añadió un pin. El foco o la llegada por `#brief` estabilizan el plano del formulario. En Chrome táctil a 390 px se verificó el enlace directo, el foco, la ausencia de desborde y la llegada al footer con y sin preferencia de movimiento reducido.

## Contacto — The Final Connection

[Grabación Chrome](faq_contacto_footer_conexion_chrome.webm) (20,40 s, viewport 1424 × 805, video 1152 × 720) · [Desktop](contacto_conexion_desktop.png) · [Móvil 390 px](contacto_conexion_mobile_390.png).

En comparación con el [cierre orbital anterior](faq_contacto_footer_final_chrome.webm), el trazo ahora parte del extremo de la última línea de FAQ, encuadra el título y sale hacia el footer. El fondo no tiene retículas ni órbitas y no hay una tarjeta alrededor del formulario. La toma muestra la entrada en perspectiva, navegación con teclado, opción elegida, validación, el estado real de envío no disponible, descarga local, salida y reversa.

Para habilitar y probar el envío, ver [configuración de Contacto](../../CONTACTO.md). No se envió correo en la revisión: falta definir el destinatario.

## Contacto sin marco y sistema tipográfico

[FAQ → Contacto → footer → reversa, Chrome](faq_contacto_footer_plano_editorial.webm) (23,40 s; viewport 1424 × 805) · [Contacto desktop](contacto_editorial_desktop.png) · [Contacto móvil 390 px](contacto_editorial_mobile_390.png).

El plano de entrada nace en la coordenada vertical del último renglón de FAQ, se ensancha, gira en perspectiva y desaparece. El fondo estable tiene sólo iluminación localizada; no queda marco, línea lateral ni SVG perimetral. El cierre repliega la máscara hacia el footer. Se mantuvieron formulario, endpoint y textos.

[Comparación desktop](tipografia_antes_despues_desktop.png) · [Comparación móvil](tipografia_antes_despues_mobile_390.png) · [44 capturas individuales, antes y después](capturas_encabezados_antes_y_despues.zip) · Mediciones CSS: [antes](tipografia_antes.json), [después](tipografia_despues.json).

La auditoría cubrió hero, estudio, servicios, planes, proyectos, tecnologías, proceso, diferenciadores, FAQ, contacto y footer. A 1424 px, los H2 variaban de 47 a 96 px, tenían interlineados entre .94 y 1.06 y tracking entre −.055 y −.079 em; ahora usan 59,8 px, 1.04, −.057 em y peso 740. En móvil a 390 px pasan del rango 34,4–48 a 37,1 px. El hero queda en 80,5/44 px, con su composición, peso y leading de display. El footer usa escala auxiliar sólo en la home. Los anchos y el ritmo vertical se coordinan con `.shell`, un máximo de 19ch para H2 editoriales (con excepciones de composición) y tokens para márgenes, separaciones y padding. Se conservaron la escala de «Diseño × Desarrollo» y las tarjetas protagonistas de Servicios.

Chrome no mostró desborde horizontal en los tamaños capturados. CLS de carga medido antes y después: ~0,0003 en desktop y 0 en móvil (una toma por viewport, sin entradas de usuario; no es una medición de campo). E2E adicional de layout entre 360 y 1440 px; recorridos históricos de Escalera y Servicios y pruebas de pins, reversa y foco en verde.

## Ajuste editorial final

[Contacto a 1424 px](contacto_editorial_final_desktop_1424.png) · [Contacto a 390 px](contacto_editorial_final_mobile_390.png) · [Chrome: FAQ → Contacto → footer → reversa](faq_contacto_footer_editorial_final.webm) (17 s; viewport 1424 × 805, video 1152 × 720).

[Comparativa de toda la home a 1424 px](tipografia_comparativa_final_desktop.png) · [Comparativa a 390 px](tipografia_comparativa_final_mobile_390.png) · [Mediciones finales](tipografia_editorial_final.json). Respecto de la escala uniforme anterior, FAQ y Contacto pasan a 71,2/42,9 px (desktop/móvil), Proyectos a 64,8/39 px y Tecnologías a 54,8/35,1 px. El nivel estándar conserva 59,8/37,1 px, y el hero 80,5/44 px.

La transición no se editó. Se verificaron las distancias de los pins históricos, el flujo compacto, el encaje del texto, la reversa y el foco del formulario en la suite E2E. No hubo desborde en las capturas de 1424 y 390 px.

## 2.1 — Architectural Reveal

[Grabación en Chrome](estudio_arquitectural_chrome.webm) (28,84 s, viewport 1424 × 805, video 1152 × 720) · [Estudio abierto en desktop](estudio_arquitectural_desktop.png) · [Estudio táctil a 390 px](estudio_arquitectural_mobile_390.png).

Compará con la [restauración anterior](../home-motion/home_cinematografica_restaurada.webm): antes, tras el panorama de cinco paneles quedaban el texto y una placa casi estática. En la nueva toma la portada y el panorama se conservan (≈0:08–0:12); después se abre una habitación con techo, piso y paredes en profundidad (≈0:13–0:16). La cámara avanza en diagonal, el contenido se descubre por máscara y la placa original se endereza. Un plano se inclina hacia la entrada de Servicios (≈0:17–0:20); desde ahí el recorrido vuelve hasta la portada con la rueda.

La arquitectura ocupa capas fuera del flujo y usa un trigger sin `pin`, anclado al último tramo del pin original. Los recorridos siguen en 419 px para Escalera y 1159 px para Servicios a 1424 × 805. En táctil no hay pins ni desborde. Se comprobó que no cambió `scenes.ts`, donde están ambas coreografías aprobadas.

### Architectural Light Gallery

[Chrome: cinco paneles → Estudio → Servicios → reversa](estudio_light_gallery_chrome.webm) (25,16 s) · [Desktop 1424 × 805](estudio_light_gallery_desktop.png) · [Móvil 390 px](estudio_light_gallery_mobile_390.png) · [Antes/después](estudio_light_gallery_antes_despues.png).

En la toma, alrededor de 0:08 se ve el panorama original, de 0:10 a 0:13 la apertura de la galería y el desplazamiento de luz, y de 0:13 a 0:16 la salida hacia Servicios. La vuelta muestra la misma secuencia en orden inverso. El estudio anterior tenía un suelo rayado y una placa punteada; esta revisión usa volúmenes de obsidiana y vidrio oscuro con reflejos amplios. Se recorta el escenario a la derecha del texto en escritorio y debajo en móvil, incluso durante las transformaciones. El logo no cambió.

La línea de tiempo conserva el movimiento de cámara, la máscara del texto, los límites del trigger y los recorridos de los pins. Sólo cambiaron los materiales, las poses internas y la iluminación del espacio. El paso hacia Servicios se hace con un plano sólido y su luz, no con un trazo añadido.

### Brand Kinetic Sculpture — Vacío TUCS

[Chrome: cinco paneles → Vacío TUCS → Servicios → reversa](estudio_vacio_tucs_chrome.webm) (25,8 s; viewport 1424 × 805, video 1152 × 720) · [Desktop 1424 × 805](estudio_vacio_tucs_desktop.png) · [Móvil 390 × 844](estudio_vacio_tucs_mobile_390.png).

Tras la retirada de los paneles, las dos concavidades se alinean: los hombros curvos y el canal redondeado se leen en el hueco, no en un logotipo añadido. El avance hacia ese canal aumenta la separación aparente de los cuerpos y devuelve el encuadre a Servicios, cuya primera tarjeta conserva su propia entrada. La reversa vuelve a formar la silueta.

Se mantuvieron los recorridos de 419 px en Escalera y 1159 px en Servicios a 1424 × 805, sin un nuevo pin. A 390 px se acerca el encuadre al hueco y se recorta la escenografía debajo de la copia, sin desborde horizontal.

## 03 — Editorial Pricing Assembly

[Chrome: Servicios → Planes → Archivo → reversa y CTA](planes_ensamble_chrome.webm) (27,08 s; viewport 1424 × 805, video 1152 × 720) · [Desktop 1424 × 805](planes_ensamble_desktop_1424.png) · [Móvil 390 × 844](planes_ensamble_mobile_390.png) · [Comparación antes/después](planes_ensamble_antes_despues.png).

En la versión anterior, cada tarjeta se desplazaba y giraba levemente por su cuenta. Ahora sale una base en perspectiva al liberar Servicios, se encastran las tres superficies y el resultado es una mesa frontal con precios y CTA alineados. Una pieza de esa base se orienta hacia la ubicación real del Archivo. El tramo se revierte con la rueda; al final de la toma, Enter sobre «Preparar brief de Tienda digital» lleva al brief con Ecommerce seleccionado, sin enviar nada.

No se añadió un pin. A 390 px las superficies se ensamblan en una columna y el foco de teclado deja el plano de lectura frontal.

### Corrección: Planes con rueda y `prefers-reduced-motion`

[Chrome con `reduce`: rueda lenta, rápida y reversa desde `/`](planes_rueda_reduce_chrome.webm) (17,52 s; viewport CSS 1424 × 805). Chrome de escritorio, rueda vía Playwright, `reduce` emulado para reproducir el valor informado por Windows. El perfil de prueba sin emulación devolvió `no-preference`; también se probó ambos valores explícitamente.

La grabación manual `grabacion_manual_precios.mp4` muestra la comparación ya frontal en la entrada. Antes de corregir, la prueba A/B sobre el mismo servidor y viewport reprodujo exactamente esa ausencia de movimiento: `reduce` no montaba la escena y `.plan-stock` devolvía `transform: none`. Con `no-preference`, las tres superficies tenían matrices 3D. El puerto 3000 correspondía al proceso Next de `tucs-digital-web`; la home devolvió `200`, `Cache-Control: no-store` y no hubo errores de página.

Después de corregir, los dos perfiles de escritorio se inicializaron con `hover: hover`, `pointer: fine` y 732 px útiles. ScrollTrigger midió `start=2853`, `end=3662`; el playhead recorrió de 0 a 1 y regresó a 0. Las tres profundidades empezaron en `[-270, -145, -270]` px, pasaron por aproximadamente `[-57, -31, -57]` px (`reduce`, gesto rápido, progreso del trigger ≈0,85 y de la timeline ≈0,72) y terminaron en `[0, 0, 0]`. Hubo cuadros intermedios visibles en la ida lenta y rápida y su reversa; un gesto que deja toda la sección fuera del viewport no puede mostrar esos cuadros sin retener el scroll.

En 1024 × 590 con mouse y en 1024 × 720 con puntero táctil emulado, el modo global fue `compact`, pero Planes conservó el ensamblaje conjunto de tres columnas. El breakpoint del efecto ahora sigue el layout, no las condiciones de pin de la home. El diagnóstico de ScrollTrigger se instrumentó sólo durante las tomas de desarrollo y se retiró del código final.

## Política de movimiento: paridad de toda la home

[Grabación Chrome con `reduce`](politica_home_reduce.webm) · [Grabación con `no-preference`](politica_home_no-preference.webm) · [Matriz por escena (CSV)](politica_movimiento_matriz.csv).

Chrome en ventana real, viewport CSS 1440 × 900, preferencias emuladas por Playwright y acceso directo a `/`. Rueda lenta de ida (hasta 39 px por evento), más rápida de vuelta (105–230 px por evento), más el retorno final con 390 px por evento. Se compararon dos poses por escena en ida y vuelta: matrices CSS redondeadas a tres decimales y, donde correspondía, opacidad, visibilidad, máscara y marcado del elemento activo. Los once pares de muestras coincidieron en ambas preferencias y al volver a las mismas posiciones. La geometría de los cinco pins fue idéntica; no hubo errores JavaScript en la captura.

La galería del Archivo no se monta sin casos publicados y no se modifica en esta fase. En Chrome táctil a 390 × 844, ambas preferencias dieron las variantes compactas, sin pin ni desborde horizontal. Se revisaron visualmente Vacío TUCS, FAQ y Contacto; sus poses y reversa, y la salida al footer, también se verifican en E2E con las dos preferencias.

La suite final pasó lint, typecheck, build y 38/38 E2E sin reintentos.
