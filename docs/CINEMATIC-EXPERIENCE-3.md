# TUCS Digital — Cinematic Experience 3.0

Referencia principal para la evolución cinematográfica de la home. El [plan maestro original](../TUCS-Digital-OpenCode-Plan-Maestro.md) sigue rigiendo el producto, el contenido y la infraestructura. Cada entrega necesita aprobación independiente. **Etapa 0, B1, B2 (Project Index / 00), C2 (Servicios y Planes), D1 (Hero 2.0 y CTA) y paridad móvil de Servicios, Tecnologías y Proceso aceptadas. Portfolio Gateway fue rechazado. Alcance actual: paridad móvil de Diferenciadores.**

## Dirección de arte y límites

Editorial de producto con profundidad, luz localizada y pausas de lectura. Un gesto protagonista por escena. La continuidad nace de un borde, una dirección de cámara o un cambio espacial, no de repetir la misma escultura, retícula, luz, cortina u órbita. Vacío TUCS es el estándar de calidad: su escultura, materiales, composición y coreografía desktop se conservan.

**Una misma dirección visual en escritorio y móvil; revisión primero en móvil.** Escritorio es la referencia de composición, orden y secuencia. En móvil se ajustan escala, encuadre y distancias según el espacio, no se reemplaza la escena por otro diseño. El scroll táctil permanece nativo y reversible. Si el contenido no cabe en el alto útil, se mantiene la misma secuencia en flujo. Este criterio reemplaza las propuestas de diseño móvil independiente y se aplica escena por escena, no certifica las variantes existentes.

Con geometría e input equivalentes, `reduce` y `no-preference` ejecutan las mismas escenas. No añadir controles ni parámetros de movimiento, variantes por preferencia del sistema, otro motor de scroll ni datos ficticios publicados en Firebase real. D2 aplica la Escalera de escritorio en móvil; Hero, la escultura de Vacío TUCS y el recorrido desktop se preservan. No tocar Firebase real ni el envío de Contacto. No hacer commits ni pushes sin autorización.

## Etapa 0 · Sistema tipográfico de la home

Los tokens viven en [`home.css`](../src/app/(public)/home.css), bajo `.site-frame:has(.cinematic-home)`. No se sustituye la tipografía existente ni se cambian pesos, interlineados, tracking o cortes aprobados. Los tamaños se calculan en CSS; esta lista es el contrato de uso.

- **Hero Display** `--ce-hero-display`: `clamp(2.8rem, 5.65vw, 6.25rem)`; hasta `43rem`, `clamp(2.75rem, 10.5vw, 3.5rem)`. Peso 750, leading `.99`, tracking `-.065em`. Mantener corte y contraste del acento.
- **Cinematic Display** `--ce-cinematic-display`: `clamp(2.5rem, 5vw, 4.85rem)`; estrecho `clamp(2.5rem, 11vw, 3.25rem)`. FAQ/Contacto: peso 740, leading `1`, tracking `-.064em`. **«Diseño × Desarrollo» no se sustituye por este token**: conserva su escala excepcional en `motion.css`.
- **Editorial Featured Heading** `--ce-featured-heading`: `clamp(2.35rem, 4.55vw, 4.5rem)`; estrecho `clamp(2.375rem, 10vw, 2.95rem)`. Archivo: ancho hasta `14ch`, leading `1.02`, tracking `-.06em`.
- **Section Heading** `--ce-section-heading`: `clamp(2.25rem, 4.2vw, 4.45rem)`; estrecho `clamp(2.25rem, 9.5vw, 2.75rem)`. Hasta `19ch`, peso 740, leading `1.04`, tracking `-.057em`. Tecnologías conserva el rol óptico `--ce-technology-heading`, adaptado al espacio orbital.
- **Card Heading** `--ce-card-heading`: `clamp(1.12rem, 1.44vw, 1.42rem)`, leading `1.24`. Mantener el título de la tarjeta protagonista de Servicios y los títulos de Archivo/Proceso (`--ce-exhibit-heading`) como excepciones explícitas.
- **Body Large** `--ce-body-large`: `clamp(1.0625rem, calc(1rem + .35vw), 1.25rem)`. Contrato para entradillas futuras; no se aplica masivamente al cuerpo existente ni a escenas con encaje aprobado.
- **Body** `--ce-body`: `clamp(1rem, 1.18vw, 1.125rem)`, leading `1.54`. Hero `34ch`, descripción editorial hasta `49ch`, Contacto `35ch`; las medidas son máximos, no anchos obligatorios.
- **Caption** `--ce-caption`: `clamp(.75rem, .86vw, .85rem)`, metadatos y footer; no usar para instrucciones esenciales.
- **Eyebrow** `--ce-eyebrow`: `clamp(.7rem, .84vw, .8rem)`, leading `1.5`, tracking `.12em`. Identificación de escenas, no cuerpo de lectura.
- **Button Label** `--ce-button-label`: `clamp(.875rem, 1.04vw, 1rem)`, base de controles de la home. El CTA del Hero conserva `--ce-hero-action-label` (`.9rem` / `.8rem` estrecho) para proteger su composición. Objetivo de área táctil de al menos `44px` sin achicar el hitbox para encajar.

El shell existente mantiene su techo de `84rem` (1344 px a 16 px raíz), el gutter de 20 px en móvil y los espaciados fluidos de escena. Para escenarios con pin, medir la altura útil debajo del header sin reducir textos para que entren. Separar layout (`43rem` para variante estrecha actual), capacidad de entrada (hover/puntero) y viabilidad geométrica del pin. Usar `svh` para un encuadre estable; considerar `dvh` sólo si el cambio de barra del navegador no altera el progreso. Validar reflow real a 200 %, orientación, texto largo, fuentes tardías y foco.

## Contratos de arquitectura

- Mantener [`home-motion-policy.ts`](../src/components/animations/home-motion-policy.ts) y un único montaje en orden DOM. ScrollTrigger y SplitText se registran una vez; Lenis comparte el ticker de GSAP sólo donde corresponde y no intercepta scroll táctil. Flip se registra sólo si el bento lo requiere y a partir de la dependencia GSAP existente.
- **Un dueño por propiedad y nodo.** Separar layout/ancla estable, recorte, perspectiva, scrub, entrada, flotación, puntero y reflejos. Máscaras y `overflow` sobre envolturas exteriores, no en el padre directo del volumen `preserve-3d`. No medir como ancla una cara girada. No poner Flip y transformación 3D en el mismo nodo.
- Conservar orden DOM, foco, lectura sin JS, navegación por anclas y restauración con Atrás. Cleanup con `gsap.context`, `revert()` de SplitText, y limpieza de tweens, listeners, observadores y ticker. Leer geometría en bloque y refrescar cuando cambie de verdad; no por frame ni por cualquier mutación. Ningún pin nuevo puede superponerse con uno existente.
- Reservar geometría de imágenes y texto. Usar transform y opacidad en capas acotadas; acotar `clip-path`, evitar blur continuo y suspender el ambiente al salir de cuadro o al ocultar la pestaña. Comparar paint, recálculos y tareas de más de 50 ms contra la base; la emulación no certifica rendimiento de hardware.

## Roadmap por aprobación visual

Orden vigente: **A** dirección y modelo (aprobados conceptualmente) → **B1** Proyectos dinámicos, sin escena nueva → **B2** Project Index / 00 desktop y móvil, con aprobación visual propia → **C** Servicios y Planes → **D** Hero 2.0 y mejoras móviles → **E** resto editorial, microinteracciones y cierre. Los puntos numerados siguientes conservan la referencia histórica de escenas y criterios; el Portfolio Gateway no se vuelve a implementar.

1. **Etapa 0 — Protección, escala y responsive.** Respaldo verificable, tokens explícitos, corrección de Contacto a 320 px y comparación de ScrollTriggers. Sin tocar timelines o escenas.
2. **Etapa 1 — 04 Proyectos destacados / Portfolio Gateway**, inmediatamente tras aprobar Etapa 0. Con cero fichas, el borde de Planes se abre como umbral y revela «Archivo en preparación»; en móvil es una cubierta vertical que libera el acceso al laboratorio orbital. Con una, portada protagonista sin carrusel ficticio ni pin. Con varias, dos estados editoriales con [Flip y scrub](https://demos.gsap.com/demo/scrubbed-bento-gallery/) para posición y escala 2D y otra capa para perspectiva; móvil con galería táctil nativa y gesto vertical libre. Probar 1 y varias con fixtures aisladas, nunca con datos publicados falsos.
3. **Etapa 2 — Hero 2.0.** Mantener el titular y CTA. De [Horizontal Text](https://demos.gsap.com/demo/horizontal-text/) tomar la sincronización de máscaras de líneas con palabras en profundidad, no la marquesina. «impulsa» inicia el gesto, «negocios» lo remata. Notebook con roles separados de entrada, scroll, flotación, tilt y reflejo; retorno elástico acotado y un solo tweener por propiedad. En touch, escala protagonista, movimiento por scroll y pulsación discreta sin bloquear gestos. El Hero nuevo debe entregar a la Escalera vigente mientras no se apruebe la siguiente entrega. La imagen actual no permite un giro 360° auténtico.
4. **Etapa 3 — Escalera móvil.** Misma cubierta «Diseño × Desarrollo», obturador vertical de cinco paños, exposición reversible y relevo a Vacío TUCS. Mismo encuadre a ancho completo; pin sólo si Estudio cabe. Sin cambiar la escultura ni el recorrido desktop.
5. **Etapa 4 — Servicios y Planes móviles.** Primera revisión: pila de Servicios con la coreografía de escritorio y encuadre por geometría. Planes queda fuera del lote autorizado de Servicios → Tecnologías → Proceso → Diferenciadores. Mantener legibles y accesibles texto, precios y CTA.
6. **Etapa 5 — Tecnologías, Proceso y Diferenciadores móviles.** Una escena por vez, tomando su composición y coreografía desktop como referencia.
7. **Etapa 6 — FAQ, Contacto y footer móviles.** Conservar los trazos, apertura y relevo desktop sin cubrir el acordeón ni mover el formulario durante la interacción.
8. **Etapa 7 — Microinteracciones.** [Magnetismo](https://demos.gsap.com/demo/magnetic-button-overwrite-modes/) sólo para CTA principales seleccionados: mover visual interno, no hitbox; touch con presión breve, teclado y foco intactos. Acciones secundarias con movimiento de icono o luz. Sin cursores personalizados ni movimiento continuo detrás de todo.
9. **Etapa 8 — Auditoría final y optimización.** Validar composición y video de cada escena, comparar performance contra la base y cerrar regresiones sin modificar la identidad aprobada.

## Puerta de aceptación por escena

[Referencias aprobadas](qa/cinematic-2/README.md). El [storyboard móvil anterior](qa/cinematic-2/mobile-cinematic-plan.md) queda como antecedente, no como dirección de arte vigente. Mantener el orden 3.0: **Proyectos precede al Hero y a la Escalera**.

Probar los 11 tamaños (320 × 700, 360 × 800, 375 × 812, 390 × 844, 430 × 932, 768 × 1024, 1024 × 768, 1152 × 720, 1280 × 800, 1440 × 900 y 1920 × 1080), más orientación, zoom e input reales o emulados con el alcance indicado. Entregar captura aprobable, entrada, pose protagonista, salida, rueda o touch rápido/lento, reversa, interacción, lint/typecheck/build/E2E y evidencia de rendimiento para cambios de motion. Si reproducción manual y grabación automatizada divergen, reproducir y explicar la diferencia antes de aprobar. No pasar a la próxima etapa sin aprobación.
