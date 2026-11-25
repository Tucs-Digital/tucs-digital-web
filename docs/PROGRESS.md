# Seguimiento de implementación

## 2026-11-25 — Entrega a GitHub

- Publicación del trabajo autorizada en la rama `motion/proceso-revision-visual`, sin integrar en `main` ni desplegar. El commit `9713475` reúne la aplicación, la configuración de ejemplo y las pruebas; la documentación y sus evidencias de QA se versionan por separado.
- `.env.local`, credenciales, registros, compilaciones y resultados de ejecución quedan fuera de Git. Se conservan como evidencia las capturas y grabaciones de `docs/qa/`, incluida la auditoría manual.

## 2026-11-25 — Escenas 05–07: fijación nativa y abanico móvil

- [Auditoría manual y corrección](qa/cinematic-3/scroll-nativo-05-07.md). Checkpoint de 391 archivos verificados, historial y parches, sin `.env.local`. El video del usuario se mantuvo intacto.
- Tecnologías, Proceso y Diferenciadores usan un escenario sticky nativo en compacto; GSAP anima sus capas internas, sin posicionar el escenario. En la 07, el abanico sustituye a la pila visible en el video: centro adelantado, alas inclinadas y tres poses de lectura de texto completo. Se conservan escritorio, orden, anclas y relevos.
- Chromium, Firefox y WebKit: recorrido reversible en viewport compacto; Chromium adicionalmente con gestos táctiles emulados. Validación física pendiente. Sin CMS, Contacto ni despliegue.
- QA: lint, typecheck, build y `git diff --check` correctos; **65/65 E2E**, **3/3** repeticiones de giro/lectura de 07 y **4 pasadas / 2 omitidas por CDP** en la prueba dirigida con tres motores. La vista local del puerto 3000 también mostró los tres escenarios nativos y el abanico.

## 2026-11-25 — Corrección del scroll táctil sin rediseño

- Checkpoint autorizado de 385 archivos verificados, historial y parches, sin `.env.local`; misma rama y sin commits ni despliegue.
- Se centralizó el recálculo con `100svh`, se conserva el avance activo y se sincroniza el medidor de Proceso. Las cinco fijaciones móviles exigen un 18 % menos de recorrido en las dos alturas medidas, sin cambiar las poses ni el recorrido de escritorio.
- QA: `npm run lint`, `npm run typecheck`, `npm run build`, `git diff --check` y `npm run test:e2e -- --workers=1`: **63/63**. Las pruebas focalizadas de altura, orientación y restauración pasaron dos veces (**10/10**).
- [Diagnóstico comparado y dos videos](qa/cinematic-3/scroll-movil-verificacion.md): recorrido completo y reversa a 390 × 844 y 320 × 700, repetición del cambio de altura, rotación, Atrás y paridad de preferencias. Validación en Chromium/Chrome con touch emulado; pendiente Android y iOS físicos. No se tocó el CMS, Firebase real ni el envío de Contacto.

## 2026-11-24 — Auditoría de navegación móvil, sin cambios de diseño

- [Video y diagnóstico de la home](qa/cinematic-3/auditoria-scroll-movil.md). Scroll nativo hasta el footer y reversa con altura fija. Se reprodujo salto de capítulo y desfase del medidor al cambiar la altura visible, además de una permanencia prolongada en escenas fijas. No se implementaron correcciones ni se desplegó.

## 2026-11-24 — Paridad móvil · Diferenciadores

- Proceso de desarrollo aprobado. Checkpoint de 374 archivos verificados, historial y parches, sin `.env.local`.
- Diferenciadores comparte el abanico 3D, la luz y los tres trazos de salida con escritorio. En teléfono los planos se escalonan para conservar el texto; el scroll táctil sigue siendo nativo. Los ramales llegan desde Proceso y la escena libera FAQ sin tocar su acordeón.
- QA: lint, typecheck, build, **60/60 E2E** y **6/6** repeticiones de Diferenciadores. Validación de unión de los ramales, reversa, FAQ por teclado, reflow y contraste claro/oscuro.
- [Alcance y verificación](qa/cinematic-3/diferenciadores-paridad.md). Es la última escena del lote solicitado. Planes, CMS, Contacto y despliegue quedan fuera.

## 2026-11-24 — Paridad móvil · Proceso de desarrollo

- Tecnologías aprobado. Checkpoint de 367 archivos verificados, historial y parches, sin `.env.local`.
- Proceso comparte con escritorio cuatro capítulos, cámara, compuertas, ruta, medidor y los tres ramales de salida. Encuadre vertical con scroll táctil nativo; en alturas bajas conserva la cámara sin fijar. El trazo de Tecnologías llega al nodo real de entrada.
- QA: lint, typecheck, build y **57/57 E2E** en la repetición completa. Rotación, reversa, Atrás, legibilidad, contraste claro/oscuro y traza comparativa; gestos táctiles emulados.
- [Alcance y verificación](qa/cinematic-3/proceso-paridad.md). Diferenciadores queda para su propia entrega. Sin CMS, Firebase real ni despliegue.

## 2026-11-24 — Paridad móvil · Tecnologías

- Paridad móvil de Servicios aprobada. Checkpoint de 360 archivos verificados, sin `.env.local`, con historial y parches.
- Tecnologías comparte con escritorio la órbita, los cinco acercamientos, el contador y la señal SVG. Fijación por geometría y scroll nativo; en alturas bajas se conserva la órbita en flujo. No se modificaron Proceso, Diferenciadores, CMS ni despliegue.
- QA: lint, typecheck, build, **54/54 E2E** y **6/6** repeticiones de Tecnologías. Pruebas de encuadre, reversa táctil, paridad de poses, contraste y alineación de la señal con el carril de Proceso.
- [Alcance y revisión](qa/cinematic-3/tecnologias-paridad.md). Proceso de desarrollo queda como siguiente fase.

## 2026-11-24 — Paridad móvil · Servicios

- Primera fase del lote Servicios → Tecnologías → Proceso → Diferenciadores. Checkpoint autorizado de 353 archivos, historial y parches, sin `.env.local`.
- Pila 3D de escritorio compartida con móvil. Geometría vertical, scroll táctil nativo, indicador y CTA sincronizados en ambos sentidos, retorno desde ficha y alternativa en flujo para pantallas bajas. No se modificaron CMS, Planes, las otras escenas ni el despliegue.
- QA: lint, typecheck, build, **51/51 E2E**, **6/6** repeticiones de Servicios y **3/3** con emuladores aislados. Touch emulado con reversa, teclado, ancla, vista sin JS y contraste claro/oscuro.
- [Alcance y verificación](qa/cinematic-3/servicios-paridad.md). Tecnologías queda para la próxima revisión.

## 2026-11-24 — D2 · Paridad de la Escalera

- El recuadro de D2 fue rechazado. Nueva dirección: mismo diseño, estructura y secuencia de escritorio también en móvil, con revisión móvil primero. Checkpoint autorizado de 350 archivos, historial y parches, sin `.env.local`.
- La Escalera comparte cubierta, cinco paños y timeline con el recorrido desktop. Con altura suficiente se sostiene por `transform` en touch sin interceptar el scroll; en pantallas bajas mantiene la secuencia en flujo. Hero, CTA, escultura de Vacío TUCS y recorrido desktop preservados.
- QA: lint, typecheck, build, **48/48 E2E** y **6/6** repeticiones de Escalera. Chrome: touch emulado, reversa y Atrás, cambios de tamaño, paridad de preferencias, claro/oscuro y traza sin saltos en la muestra móvil.
- [Alcance y evidencias](qa/cinematic-3/escalera-paridad.md). No se inició la revisión de Servicios ni se desplegó.

## 2026-11-24 — Cinematic Experience 3.0: D2 · Escalera móvil

- D1 y ajustes de CTA aprobados. Checkpoint de 339 archivos verificados en `Temp/opencode/tucs-escalera-d2-20261124-153653`, con historial y parches, sin `.env.local`.
- Ventana compacta de cinco paños en flujo, con entrada en profundidad, exposición conjunta, salida ascendente y reversa. Hero, Vacío TUCS y Escalera desktop preservados. Sin Firebase real, despliegue ni cambios al formulario.
- [Alcance y verificación](qa/cinematic-3/escalera-d2.md). Servicios y Planes móviles quedan para su propia entrega.
- QA: lint, typecheck, build, **48/48 E2E** y **6/6** repeticiones de D2. Chrome: 11 tamaños más paisaje, teclado/anclas, paridad de preferencias, reflow y touch emulado.

## 2026-11-24 — D1 · Ajuste del Hero, CTA y contacto

- Checkpoint autorizado `Temp/opencode/tucs-hero-cta-20261124-152010`: 329 archivos verificados, historial y parches, sin `.env.local`.
- Notebook con más giro en mouse, también sobre ambos CTA del Hero. Magnetismo selectivo de CTA principales y respuesta ligera de acciones secundarias sin mover el hitbox. WhatsApp, llamadas e Instagram centralizados; acceso directo desde Contacto y footer. Destinos del Hero y envío del brief sin cambios.
- [Alcance y QA](qa/cinematic-3/hero-cta.md). Sin Firebase real, despliegue ni cambios a Escalera o Vacío TUCS.
- Verificación: lint, typecheck, build, **45/45 E2E**, **3/3** de navegador con emuladores y **2/2** repeticiones táctiles. Evidencia en oscuro desktop y claro móvil, con foco, hitbox fijo, scroll nativo y destinos comprobados.

## 2026-11-24 — Cinematic Experience 3.0: D1 · Hero 2.0

- C2 aprobada. Checkpoint `Temp/opencode/tucs-hero-d1-20261124-150342`: 319 archivos verificados, historial y parches; se excluyó `.env.local`.
- Hero 2.0: máscaras por línea, sincronía titular–notebook, profundidad por scroll y respuesta a puntero/toque en capas independientes. Se conservan titular, CTA, Escalera y Vacío TUCS. [Implementación y QA](qa/cinematic-3/hero-d1.md).
- Verificación: lint, typecheck, build, **42/42 E2E** y **6/6** repeticiones específicas. Capturas y grabaciones en escritorio y touch; foco, paridad de movimiento, lectura sin JS, responsive y contraste comprobados en Chrome.
- Sin cambios a Contacto ni Firebase real. Escalera móvil, el resto del CMS y producción quedan para sus siguientes fases.

## 2026-11-23 — Cinematic Experience 3.0: C2 · Servicios, planes y precios

- C2 autorizada sobre `motion/proceso-revision-visual`. Checkpoint previo `Temp/opencode/tucs-planes-c2-20261123-134522`: 303 archivos verificados, historial y parches; sin `.env.local`, commits ni pushes.
- `/admin/planes` ofrece borrador, publicar/republicar y archivar. Los precios se editan por plan y aparecen en la ficha de su servicio; la home conserva el ensamble y muestra hasta tres destacados. El servicio puede detallar público, alcance, exclusiones, FAQ y área del brief. Envío de Contacto y coreografía GSAP sin cambios.
- Se migraron sólo las tres modalidades vigentes y sin importes al emulador. [Flujo, prueba y alcance](qa/cinematic-3/planes-c2.md). Firebase real, despliegue y Hero 2.0 fuera de C2.
- QA: lint, typecheck, build, 39 E2E generales, 8 editoriales, 3 del perfil local y 4 casos de navegador aislado. Capturas y grabación en el informe. Planes y su ficha se revisaron en Chrome con ambas preferencias de movimiento.

## 2026-11-23 — Cinematic Experience 3.0: C1 · Servicios desde el CMS

- B2 aceptada. C1 mantiene la pila de Servicios y su relevo hacia Planes; conecta Home, `/servicios` y `/servicios/[slug]` a publicaciones del emulador. Borrador privado separado, portada visual intacta y CTA sincronizado con la tarjeta activa; Planes y envío del brief sin cambios.
- Se migraron los cinco servicios vigentes sin importes al catálogo vacío local. [Alcance y QA](qa/cinematic-3/servicios-c1.md). Checkpoint local con 286 archivos verificados, bundle Git y parches en `Temp/opencode/tucs-servicios-c1-20261123-112001`. Sin Firebase real, commits ni pushes.
- Pasaron lint, typecheck, build, **39/39 E2E** generales, **6/6** pruebas editoriales, **3/3** del perfil local y **3/3** en navegador aislado (publicación de Proyectos, publicación de Servicios y caída de Firestore).

## 2026-11-23 — Cinematic Experience 3.0: B2 · Project Index / 00

- B1 quedó aprobada como integración editorial. La lista provisional se reemplazó por la escena Project Index / 00 con máscaras, cámara y transferencia de señal, preservando el orden y las escenas vecinas. Visual pendiente de aprobación; Hero 2.0 y Servicios/Planes no se iniciaron.
- Categoría, portada con texto alternativo y enlace HTTPS confirmado en el mismo CMS. Detalle público en `/proyectos/[slug]` y CTA hacia `/#brief`, sin tocar el envío. Demos propios actualizados sólo en el emulador; no se cargaron sitios externos ficticios ni se activó Firebase real.
- Checkpoint previo `Temp/opencode/tucs-project-index-b2-20261123-095734`: 269 archivos verificados con SHA-256, historial, parches y copia de los cuatro demos. Sin commits ni pushes.
- Verificación final: lint, typecheck, build y **39/39 E2E** generales; **6/6** pruebas editoriales, **3/3** del perfil local y **2/2** de navegador aislado. [Grabaciones, capturas y poses medidas](qa/cinematic-3/proyectos-b2.md) del relevo Planes → Proyectos → Tecnologías en ambos perfiles de entrada.

## 2026-11-22 — Cinematic Experience 3.0: B1 · Proyectos dinámicos

- Portfolio Gateway rechazado y desactivado, con sus fuentes y evidencias preservadas. Project Index / 00 seleccionado sólo como concepto; B2 visual pendiente de revisión. Hero 2.0 no iniciado.
- [Contrato de publicación, transición y QA](qa/cinematic-3/proyectos-b1.md): ficha pública y borrador en subdocumentos separados; guardar, publicar/republicar y archivar explícitos. SSR a petición en `/` y `/proyectos` sólo con emulador, sin dependencia de medios ni rutas de detalle inexistentes. Se conserva el ancla del relevo de Planes.
- Respaldo previo verificado: `Temp/opencode/tucs-proyectos-b1-20261122-180854`, 254 archivos, bundle Git y parches; sin `.env.local`. Se conserva `motion/proceso-revision-visual`; sin commits ni pushes.
- La instancia local de desarrollo no tenía proyectos ni membresías admin activas. No se inicia sesión real ni se crea una membresía sin UID aprobado; las pruebas de navegador usan Auth y Firestore emulados en una instancia aislada.
- Verificación final: lint, typecheck, build y **39/39 E2E** generales; **5/5** pruebas editoriales y de reglas, **3/3** del perfil local y **2/2** de navegador (recorrido completo y caída de Firestore). Perfil híbrido activo en `127.0.0.1:3000`: `/` y `/proyectos` devuelven HTTP 200 sin caché y el panel anónimo redirige al login.

## 2026-11-21 — Cinematic Experience 3.0: Etapa 1

- Etapa 0 aprobada. Se corrigió la etiqueta 320 × 700 de su CSV; el `innerWidth` previo era 328 por desborde. Sin cambios visuales retroactivos.
- [Portfolio Gateway](qa/cinematic-3/etapa-1.md): cubierta lateral en escritorio y vertical en móvil, con cámara, máscara, umbral editorial y relevo Planes → Tecnologías sin reescribir las escenas vecinas. Cero trabajos en la home local; uno y varios verificados sólo con fixtures (Flip + scrub en escritorio, carrusel nativo en touch).
- Respaldo de 244 archivos con SHA-256 y bundle Git verificado. Chrome con recorrido de rueda y touch, rápido y lento, ida y reversa. Lint, typecheck, build y **42/42 E2E** de esa entrega histórica. El diseño fue rechazado después; no se avanzó con Hero 2.0.

## 2026-11-21 — Cinematic Experience 3.0: Etapa 0

- [Master Plan aprobado](CINEMATIC-EXPERIENCE-3.md) incorporado al proyecto. Se formalizaron los roles tipográficos sin reescalar las escenas; Contacto a 320 px pasa de 8 a 0 px de desborde, sólo con CSS.
- Respaldo `Temp/opencode/tucs-ce30-etapa0-20261121-142550`: 236 archivos verificados con SHA-256, historial Git y parches. Rama y HEAD preservados, sin commits ni pushes. No se inició Portfolio Gateway.
- [Comparativas, video y verificación](qa/cinematic-3/etapa-0.md): 11 resoluciones más orientación, touch y zoom real de Chrome al 200 %. Pins y timelines sin cambios. Lint, typecheck, build y **39/39 E2E**, sin reintentos. Pendiente de aprobación visual.

## 2026-11-21 — Mobile Cinematic Experience: Plan

- Auditoría táctil de la home a 360, 390, 430 y 768 px; comparación con escritorio a 1440 px. Escalera limitada a 16 px, Proceso sin cámara de capítulos y Diferenciadores sin montaje compacto.
- [Storyboard por escena, evidencia y criterios de Build](qa/cinematic-2/mobile-cinematic-plan.md). Recomendada la Escalera como primer Build aislado; pendiente aprobación. Sin cambios en código, coreografías ni servicios.

## 2026-11-21 — Política de movimiento de la home

- Auditoría de JavaScript, CSS, montaje diferido, GSAP/ScrollTrigger y Lenis. Sólo quedaban tres bloqueos compactos por preferencia (Vacío TUCS, FAQ, Contacto/footer) y dos media queries CSS para FAQ y Contacto. Se retiraron sin cambiar sus coreografías. La preferencia no interviene en el montaje ni en las variantes.
- `src/components/animations/home-motion-policy.ts` concentra ancho, altura, hover/puntero y la configuración de Lenis. `AGENTS.md`, plan maestro y playbook registran la decisión para escenas futuras. Se agregaron regresiones de código y movimiento compacto en ambos perfiles.
- Respaldo previo verificado en `Temp/opencode/tucs-pre-motion-policy-20261121-130158`; sin commits ni pushes. No se implementó 04 — Proyectos destacados.
- Chrome a 1440 × 900: entrada automática y once comprobaciones de ida/reversa equivalentes; cinco pins con idénticas medidas. A 390 px, variantes activas sin pins ni desborde. [Grabaciones y matriz](qa/cinematic-2/README.md#política-de-movimiento-paridad-de-toda-la-home). Lint, typecheck, build y **38/38 E2E** sin reintentos.

## 2026-11-21 — Planes: reproducción con rueda y preferencia de Windows

- Causa reproducida en Chrome sobre `/`: la escena de Planes sólo se montaba con `no-preference`; con `reduce` sólo quedaba la comparación frontal. El servidor del puerto 3000 pertenece al repo actual y respondió sin caché de documento.
- Se quitó la condición de movimiento en Planes, se alineó su breakpoint al layout y se agregó alcance y suavizado local al scrub. No cambian diseño, textos, CTA, Lenis ni otras escenas. [Grabación con `reduce` y mediciones de desarrollo](qa/cinematic-2/README.md#corrección-planes-con-rueda-y-prefers-reduced-motion).
- Respaldo SHA-256 en `Temp/opencode/tucs-pre-pricing-wheel-20261121-122836`. Se retiró el diagnóstico temporal. Sin commits ni pushes.
- Lint, typecheck, build y **35/35 E2E** sin reintentos. Las pruebas nuevas registran cuadros intermedios en ambos sentidos con las dos preferencias y verifican el ensamblaje conjunto en viewport bajo.

## 2026-11-21 — 03 · Planes y precios / Editorial Pricing Assembly

- Vacío TUCS aprobado y protegido. Planes ahora reúne las tres modalidades en una sola mesa de comparación: base con entrada oblicua, superficies que encastran en 3D y plano de lectura con los CTA alineados. En móvil se ensambla una columna conforme entra cada modalidad. Sin pin nuevo y con alternativa estática para movimiento reducido.
- La liberación del pin de Servicios marca el arranque de Planes. Al final, se despliega un tramo de la base de Planes en dirección al Archivo real, sin tocar Proyectos. Sin cambios en textos, importes, destinos de CTA, formulario ni otras escenas. [Evidencia](qa/cinematic-2/README.md#03--editorial-pricing-assembly).
- Respaldo SHA-256 antes de editar en `Temp/opencode/tucs-pre-pricing-20261121-073336`. Rama `motion/proceso-revision-visual`, sin commits ni pushes. Proyectos queda pendiente de revisión de Planes.
- Lint, typecheck, build y **32/32 E2E** sin reintentos. La primera corrida detectó un remonte del hero al alternar la preferencia de movimiento. El listener de Planes se aisló del refresco global de GSAP; se repitieron cinco veces las pruebas de preferencia, entrada del hero y restauración con Atrás: **15/15**, sin reproducir los fallos.

## 2026-11-21 — Brand Kinetic Sculpture: Vacío TUCS

- Se reemplazó Architectural Light Gallery sólo en Estudio. Dos cuerpos curvos de metal satinado, con cortes SVG transparentes y reflejos violetas, se alinean para revelar el isotipo en negativo. La cámara avanza por el canal central y se separan los volúmenes por paralaje, sin animar las tarjetas de Servicios.
- El escenario se recorta al costado en escritorio y debajo de la columna editorial en móvil. El encuadre táctil acerca el canal y conserva scroll nativo. Los cinco paneles y los recorridos de pin conservan sus tiempos. [Grabación y capturas](qa/cinematic-2/README.md#brand-kinetic-sculpture--vacío-tucs).
- Respaldo SHA-256 de los cambios locales antes de editar en `Temp/opencode/tucs-pre-vacio-20261121-071645`. Todo queda en `motion/proceso-revision-visual`, sin commits ni pushes. Planes queda pendiente de aprobación visual.
- Lint, typecheck y build OK. E2E con dos workers: 30 pasaron al primer intento, incluido Vacío TUCS; la prueba existente de restauración de scroll con Atrás pasó en el reintento. Chrome confirmó ambos recorridos de pin y la reversa.

## 2026-11-21 — Architectural Light Gallery

- Estudio conserva cámara, máscaras, reversa y recorridos; materiales de vidrio oscuro y obsidiana sustituyen suelo rayado, contornos y trama de la placa. El escenario se recorta fuera de la columna editorial y la luz acompaña el paso a Servicios. [Comparación y videos](qa/cinematic-2/README.md#architectural-light-gallery).
- Pruebas de geometría, separación de planos y texto durante la transición, y ausencia de patrones. Respaldo local verificado antes de editar; sin cambios en otras escenas, Firebase o CMS. Sin commits, pushes ni cambios en Planes.

## 2026-11-21 — 2.1: Architectural Reveal de Estudio

- Respaldo SHA-256 de `HEAD` y de 51 archivos locales antes de editar; rama `motion/proceso-revision-visual`. Arquitectura en capas propias, sin cambiar caja, timeline ni duración del pin original. La placa y la tipografía aprobadas se conservan; el último plano apunta al comienzo de Servicios sin intervenir en sus tarjetas.
- Lint, typecheck, build y **31/31 E2E**. Chrome a 1424 × 805 con rueda y reversa, y prueba táctil a 390 px sin pin ni desborde. [Grabación, capturas y comparación](qa/cinematic-2/README.md#21--architectural-reveal). Pendiente de revisión antes de Planes. Sin commits ni pushes.

## 2026-11-21 — Ajuste editorial final de Contacto y jerarquías

- Contacto: la cabecera editorial y el formulario comparten arranque en desktop; se redujo el padding y las opciones de servicio completan ambas filas sin una tarjeta contenedora. En móvil se conserva el flujo en una columna. Los cambios de implementación están acotados a `home.css` y `contact-finale.css`.
- Titulares por función: display, editorial protagonista (FAQ y Contacto), destacado (Proyectos), estándar y compacto (Tecnologías). Se conservaron las excepciones cinematográficas. La transición aprobada, las timelines, el brief y `/api/contact` coinciden por SHA-256 con el respaldo previo.
- Lint, typecheck, build y **30/30 E2E**. [Comparativas y recorrido final en Chrome](qa/cinematic-2/README.md#ajuste-editorial-final). Rama actual, sin commits ni pushes.

## 2026-11-20 — Plano editorial de Contacto y auditoría tipográfica

- Se eliminó el SVG perimetral. El cierre de FAQ alimenta un plano en perspectiva que se retira al revelar Contacto; la máscara de salida descubre el footer. No se modificaron el contenido ni la funcionalidad del brief, Resend o Firebase.
- Escala y ritmo compartidos en la home; H2 de 59,8 px en desktop y 37,1 px en móvil en los viewports auditados. Se conserva el display de «Diseño × Desarrollo» y no se cambiaron las timelines aprobadas.
- Pasaron lint, typecheck, build y **30/30 E2E**. [Video, capturas y mediciones antes/después](qa/cinematic-2/README.md#contacto-sin-marco-y-sistema-tipográfico). Rama `motion/proceso-revision-visual`, sin commits ni pushes.

## 2026-11-20 — Contacto: The Final Connection

- Se reemplazaron las órbitas y el formulario flotante por un trazo continuo FAQ → Contacto → footer, un fondo editorial y el formulario integrado. FAQ y el footer compartido quedaron intactos. [Grabación y capturas](qa/cinematic-2/README.md#contacto--the-final-connection).
- Nuevo `/api/contact`: Zod, protección de origen, señuelo, límite de cuerpo y frecuencia, Resend del lado servidor. El navegador verificó el `503` real al faltar `CONTACT_TO_EMAIL`, sin confirmación ficticia. Envío y recepción reales pendientes de configurar el destinatario. Se verificaron selección, teclado, validaciones y descarga del `.txt`.
- Pasaron lint, typecheck, build y **30/30 E2E**. Sin cambios en Firebase, CMS ni administración; sin commits ni pushes.

## 2026-11-20 — Contacto y footer orbital

- FAQ aprobada por el titular; queda intacta. Desde la costura de Contacto se abre una atmósfera con tipografía enmascarada, eco del titular, retícula y órbitas 3D. Al final, dos paños de Contacto se repliegan sobre el footer en la home, sin cambiar el componente compartido.
- El brief entra en perspectiva sin pin y se estabiliza al enfocar o seguir el ancla. Se comprobó el uso con teclado, el contenido del archivo descargado y el flujo táctil a 390 px. Pasaron lint, typecheck, build y **28/28 E2E**.
- [Grabación comparativa y reversa](qa/cinematic-2/README.md#contacto-y-footer--cierre-orbital). Rama `motion/proceso-revision-visual`, con respaldo verificado de los cambios previos. Sin commits ni pushes; sin cambios en Firebase, CMS ni administración.

## 2026-11-20 — FAQ editorial

- Diferenciadores aprobado por el titular. En la rama `motion/proceso-revision-visual`, con respaldo verificado de los cambios previos, se agregó una escena FAQ sin pin: máscaras tipográficas, dibujo reversible de reglas y cierre violeta hacia Contacto.
- Las preguntas y respuestas originales conservan `<details>/<summary>` nativos, grupo exclusivo y foco visible. Scroll y acordeón son independientes. No se modificaron las escenas aprobadas, Contacto, Firebase, CMS ni administración. Sin commits ni pushes.
- [Grabación en Chrome con rueda, mouse y teclado](qa/cinematic-2/README.md#faq--antes-de-empezar). Se ejecutaron lint, typecheck, build y E2E; la nueva prueba verifica reversa, cierre hacia Contacto y operación nativa con Enter, Tab y Espacio.

## 2026-11-20 — Diferenciadores: tríptico 3D

- Proceso aprobado por el titular. Se implementó sólo Diferenciadores en `motion/proceso-revision-visual`, con respaldo local verificado de los cambios previos. Tres planos se abren en abanico desde los extremos de los ramales de Proceso; la luz y la inclinación responden al cursor durante la lectura; tres líneas anticipan la FAQ sin modificarla. Se conservan los textos y la lectura en flujo sin pin en móvil.
- Pasaron lint, typecheck, build y **26/26 E2E**. [Grabación en Chrome y comparación con la fila base](qa/cinematic-2/README.md#diferenciadores--tríptico). No se modificaron las escenas aprobadas, Firebase, CMS ni administración. Sin commits ni pushes.

## 2026-11-20 — Iteración final de cámara de Proceso

- En la rama local `motion/proceso-revision-visual`, con respaldo de los cambios previos verificado por SHA-256. Se movieron retícula y marcos a distintas profundidades, con un giro lateral en Diseño, avance en Z en Desarrollo y expansión en Lanzamiento. La trayectoria se deforma con la cámara y termina levantando tres planos dentro de Proceso. El punto de entrada desde Tecnologías y los recorridos de ambos pins quedaron intactos.
- Lint, typecheck, build y **25/25 E2E** aprobados. La prueba verificó el giro, el avance en Z del escenario, la reversibilidad y la apertura de los tres planos. [Nueva grabación en Chrome y comparación](qa/cinematic-2/README.md). Sin commits ni pushes; Diferenciadores queda pendiente de aprobación.

## 2026-11-20 — Revisión visual de Proceso

- Servidor único de Tucs Digital en `127.0.0.1:3000`, verificado por ruta de proceso desde `tucs-digital-web` y respuesta HTTP 200. Se detuvieron sólo los árboles Next.js identificados en 3000 y 3001; 3001 quedó libre. `.env.local` existe e ignorado por Git, sin mostrar valores.
- Rama local `motion/proceso-revision-visual`, respaldo ZIP de `0aee48e` verificado contra el árbol versionado y con checksum SHA-256. Sin commits ni pushes.
- Se refinó `process-chamber.ts`: cuatro perfiles de entrada y cámara, relevos solapados y pausas de lectura, retirada de Lanzamiento con apertura en tres ramales. El trazo se prolonga en Proceso antes de fijar la escena; la órbita, la composición compacta y las demás secciones quedaron intactas.
- Pasaron `npm run lint`, `npm run typecheck`, `npm run build` y `npm run test:e2e -- --workers=2` (25/25). [Grabaciones comparables en Chrome y notas](qa/cinematic-2/README.md). Pendiente de aprobación visual antes de avanzar con Diferenciadores.

## 2026-11-20 — Migración a un historial independiente

- Se verificó por SHA-256 un respaldo local de la raíz actual y se creó una copia de trabajo separada, sin el `.git` anterior, credenciales locales, exportaciones de Firebase ni artefactos generados. El código, los recursos y las configuraciones de Firebase/CMS se copiaron sin cambios. Se ampliaron las exclusiones de `.gitignore`.
- El import `./process-chamber` de `src/components/animations/home-motion.ts` no tenía un módulo. Se reconstruyó sólo en la copia nueva sobre el HTML, contenido y estilos parciales: cuatro capítulos en perspectiva, cámara reversible, recorrido SVG y tres ramales de salida. El trazo existente de Tecnologías llega al nodo de entrada de Proceso sin alterar la órbita. En pantallas compactas sigue el recorrido en flujo, sin pin. Queda pendiente afinar visualmente el ritmo y la continuidad durante la entrada/salida y grabar una comparativa de rueda; el empalme final con Diferenciadores se reserva para esa fase.
- Pasaron `npm ci`, `npm run lint`, `npm run typecheck`, `npm run build`, `npm run test:e2e -- --workers=2` (25/25) y `npm run test:firebase-profile` (2/2). La nueva E2E comprueba ida y vuelta, profundidad, unión SVG, exclusión de pins y alternativa compacta. [Captura de Lanzamiento](qa/cinematic-2/proceso-lanzamiento.png).
- La publicación del primer commit requiere reautenticar GitHub CLI en la cuenta de destino. No se tocó la carpeta ni el remoto anterior.

## 2026-11-19 — Fases 0 y 1 completadas

**Git:** el titular confirmó que las 768 eliminaciones iniciales son intencionales y autorizó el bootstrap en la misma raíz. Se inspeccionaron `git status --short`, `git branch --show-current`, `git diff --stat`, `git diff --cached --stat` y el árbol antes de editar: rama `main`, índice sin cambios. Se trabajó localmente, sin restauraciones, staging, commits ni sincronización.

**Insumos:** se revisaron las dos homes de referencia, el mockup de administración y la lámina visual. Hay 2 logos PNG, 4 fondos SVG, 3 formas, 5 decoraciones, 9 iconos, tokens CSS y un ejemplo GSAP. No estaban presentes el ZIP ni el README propio del pack de assets. No hay modelo ni render independiente de laptop; la del hero es decorativa, hecha en HTML/CSS. Los originales permanecen en su ubicación; `public/assets/` contiene solo los archivos utilizados.

**Arquitectura:** layouts y contenido con App Router/Server Components; interactividad en navbar y tema. Preferencia persistente Dark/Light/System antes de hidratar. CSS basado en `styles/theme.css`, Manrope local y enlaces tipados. El bootstrap se configuró manualmente para conservar las referencias de la raíz. El ejemplo GSAP queda fuera de la aplicación compilable. Se usó ESLint 9 por compatibilidad declarada de los plugins de React, import y accesibilidad de `eslint-config-next`; revisar la migración al actualizar esos plugins.

**Archivos de la entrega:**
- Raíz: `.env.example`, `.gitignore`, `README.md`, `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `playwright.config.ts`. Next generó `next-env.d.ts`.
- `src/app/`: layout raíz y estilos; `(public)/`: layout, inicio, servicios, proyectos, nosotros y contacto. Proyectos y contacto muestran estados vacíos explícitos.
- `src/components/website/`: `brand`, `navbar`, `footer`, `hero`, `action-link`, `section-page`, `theme-provider` y `theme-picker`. `src/config/site.ts`: datos de identidad y navegación.
- `public/assets/{logos,backgrounds}/`: dos logos originales y dos órbitas. `tests/public-site.spec.ts`: pruebas en navegador.

**Comandos y resultados (Node 24.12.0 / npm 11.6.2 en Windows):**
- `npm install`: instalación y lockfile local. `npx playwright install chromium --only-shell`: navegador de pruebas.
- `npm run lint`: pasó con cero advertencias; se corrigió la exportación de PostCSS.
- `npm run typecheck`: pasó, incluidas las rutas tipadas.
- `npm run build`: pasó en producción. Cinco páginas públicas prerenderizadas más la 404 de Next.
- `npm run test:e2e`: 4/4 casos aprobaron sobre `next start`. Se corrigió la selección nativa al recargar el tema guardado. Se verificó la paleta antes de hidratar bloqueando los bundles JS, la reacción a la preferencia del SO, Escape y foco en móvil, CTA y ausencia de desborde en 360, 390, 430, 768, 1024, 1280 y 1440 px. La suite genera capturas dark/light a 390 y 1440 px en `test-results/`.

## Fase 2 — Home editorial y revisión visual

- **Diagnóstico previo:** capturas del servidor de desarrollo existente en `localhost:3000` a 1440×900 y 390×844, contrastadas con `home_dark.png` y `home_light.png`. A 1440 px, el hero anterior medía 726 px y su h1, 256 px. En móvil los CTA ocupaban dos filas (112 px). En el punto inmediatamente inferior a los botones, la inspección del DOM devolvió únicamente los contenedores normales. El enlace de salto estaba fuera de la ventana hasta recibir foco. Se observó el indicador flotante de Next en desarrollo, no un tercer botón blanco. No se pudo atribuir con certeza el artefacto reportado a ese indicador; se desactivó con `devIndicators: false` sin afectar los errores de desarrollo ni el foco accesible.
- **Hero:** jerarquía más compacta, órbita fuera del texto, degradado por tema y dos CTA de 44 px en una fila a 390 px. El resultado a 1440 px mide 546 px de alto (h1: 203 px); a 390 px, 521 px. Se retiró la laptop geométrica y se aisló **sólo el objeto** de la lámina de identidad `references/visual-reference.png` (caja de origen `x=450, y=220, 545×289`, máscara de silueta). Derivado: `public/assets/brand/laptop-editorial.webp`, 16 634 bytes con transparencia. No es un modelo 3D ni una captura de interfaz.
- **Contenido:** inicio, estudio, servicios, planes, archivo de proyectos, tecnologías, proceso, diferenciadores, FAQ, contacto rápido y footer. Las modalidades indican «A cotizar»; el archivo vacío no atribuye trabajos a clientes. El brief descargable es local: conserva el texto al elegir un plan, precarga el servicio y no envía una consulta. La recepción real queda para la fase correspondiente.
- **Arquitectura:** `src/lib/content/home.ts` define las secciones serializables, su orden y visibilidad. `src/components/website/home/` las presenta en servidor; sólo el brief y los enlaces de selección requieren estado compartido en cliente. Hooks declarativos `data-motion` y `data-motion-target`, sin timelines, pinning ni contenido oculto.
- **Verificaciones:** `npm run lint`, `npm run typecheck` y `npm run build` aprobados. `npm run test:e2e`: **8/8** sobre la compilación de producción. Siete anchos entre 360 y 1440 px; tema persistente, teclado, FAQ sin JavaScript, preselección del plan y descarga. Axe, reglas WCAG A/AA activadas: sin infracciones detectadas en las dos combinaciones probadas (dark/escritorio y light/móvil). Esta verificación automática no equivale a una certificación.
- **Evidencia:** [antes](qa/fase-2/hero-anterior-dark.webp), [hero dark](qa/fase-2/hero-dark-1440.webp), [hero móvil light](qa/fase-2/hero-light-390.webp) y [home completa](qa/fase-2/home-completa-dark.webp). Las cuatro capturas originales de la entrega (dark/light × móvil/escritorio) se regeneran en `test-results/`.
- **Pendientes:** revisión visual del titular, copy comercial definitivo, casos autorizados y canal de consultas. Fase 3 pendiente de autorización.

## Fase 3 — Experiencia cinematográfica

**Entrega:** hero con SplitText por palabras, entrada del texto y CTA, flotación breve de la laptop y composición controlada por scroll. Una cortina de cinco paneles descubre el estudio; el siguiente pin recorre las tarjetas de servicios en profundidad. Los planes entran escalonados, el proceso dibuja su línea y activa los pasos en orden, y la escena de contacto da prioridad al foco del formulario. Tecnología, FAQ y diferenciadores conservan la lectura estática.

**Implementación y alcance:**
- `src/components/animations/{cinematic-home,home-motion,scenes}`: importación diferida tras hidratar, `gsap.matchMedia` por dispositivo, `gsap.context` por sección, `ScrollTrigger`, `SplitText` y Lenis. GSAP es el único reloj de Lenis; el scroll notifica a ScrollTrigger. Al salir o cambiar de preferencia se revierten pins, estilos, texto dividido, listeners y ticker. Las fuentes y los cambios de altura del acordeón actualizan las mediciones.
- `src/app/(public)/{page.tsx,home.css,motion.css}`, `src/components/website/home/sections.tsx` y navbar: HTML de contenido en servidor, capas decorativas sin foco, indicadores de progreso, navegación de respaldo sin JavaScript. La identidad y el arte aprobados en fase 2 se conservan.
- Desktop con puntero fino y espacio suficiente: pins con reserva de espacio. Móvil, táctil y vistas compactas: desplazamiento nativo y presentaciones cortas. Movimiento reducido: vista editorial estática, incluso si cambia el ajuste con la página abierta.
- Portfolio dimensionado según `scrollWidth - clientWidth`, con scroll nativo en móvil. Sólo activa escena horizontal si hay dos o más fichas, desborde real y altura suficiente. El sitio público sigue vacío; las pruebas de geometría no publican datos.
- Se corrigió el aterrizaje directo a `/#brief` después de calcular los espaciadores y se verificó la descarga local. `package.json` y lockfile: GSAP 3.15.1 y Lenis 1.3.27. Sin cambios de infraestructura ni sincronización Git.

**Verificación final en producción:** `npm run lint` sin advertencias, `npm run typecheck` sin errores, `npm run build` con las cinco páginas públicas prerenderizadas. `npm run test:e2e`: **13/13** en Chromium. Se mantienen las ocho pruebas anteriores; `tests/motion.spec.ts` añade cinco recorridos: ida/vuelta y liberación de pins, cambio de tema durante el pin y limpieza al navegar; movimiento reducido inicial y en vivo; acceso directo al brief; móvil/orientación y progreso reversible; galería con cantidades variables. Las dos auditorías axe incluidas pasaron. Las comprobaciones móviles son de navegador con viewport emulado, no una certificación en equipos físicos.

**Evidencia local:** [video del hero, escalera, servicios y llegada a precios](qa/fase-3/recorrido-cinematico.webm), [escalera oscura](qa/fase-3/escalera-dark.webp), [pila clara](qa/fase-3/servicios-light.webp) y [proceso en móvil](qa/fase-3/proceso-mobile.webp).

**Punto de parada:** fase 3 implementada y disponible para revisión visual. Firebase, CMS y despliegue siguen pendientes de autorización.

## Fase 3.1 — Refinamiento de la escalera y la pila

Se ajustaron las dos timelines GSAP existentes. La escalera conserva sus cinco paneles; cada uno muestra un tramo de una misma órbita violeta. El cambio de portada a estudio ocurre cuando los tramos se juntan, y el texto y la placa del estudio acompañan la apertura. La entrada y la salida se recorren también en sentido inverso.

En Servicios, la composición parte más arriba y las tarjetas se relevan como superficies opacas. Las anteriores retroceden en profundidad, escala y rotación; el título del área activa y la marca de progreso siguen el mismo instante de relevo en la timeline. Los nombres proceden de las tarjetas existentes. Los reflejos y sombras se ajustan por tema. En móvil continúa el scroll nativo; con movimiento reducido se lee la lista estática.

**Mediciones antes/después** (Chromium de escritorio, 1440 × 900, mismo viewport en ambos builds):
- Desde el borde inferior del header hasta la tercera tarjeta a mitad de la pila: **286 → 125 px**.
- Recorrido fijado de escalera: **630 → 468 px**; de servicios: **1720 → 1260 px**. En conjunto, **622 px menos** de scroll fijado (26,5 %).

**Archivos:** `src/components/animations/scenes.ts`, `src/app/(public)/motion.css`, `src/components/website/home/sections.tsx`, `tests/motion.spec.ts` y `docs/qa/fase-3.1/`. Sin dependencias nuevas.

**Verificación:** `npm run lint`, `npm run typecheck` y `npm run build` aprobados. `npm run test:e2e`: **14/14** sobre producción. La nueva prueba recorre las cinco tarjetas y vuelve a las primeras; contrasta el nombre y la marca activa con la tarjeta en primer plano y verifica el margen superior. Siguen pasando las pruebas de scroll nativo móvil, movimiento reducido, tema, navegación, brief y axe.

**Evidencia:** [comparativa fase 3 / 3.1 lado a lado](qa/fase-3.1/comparativa-3-vs-3.1.webm) (11,75 s). Capturas de ambos builds con el mismo avance por fotograma hasta la llegada a precios; la versión más corta conserva su último cuadro para permitir la comparación. Escalera [Dark](qa/fase-3.1/escalera-dark.webp) / [Light](qa/fase-3.1/escalera-light.webp); Servicios [Dark](qa/fase-3.1/servicios-dark.webp) / [Light](qa/fase-3.1/servicios-light.webp).

**Punto de parada:** fase 3.1 terminada; pendiente de revisión visual del titular.

## Auditoría de localhost — posterior a fase 3.1

Reproducida la discrepancia antes de editar: el Chrome local comunicaba `prefers-reduced-motion: reduce`; el video anterior componía posiciones de scroll programáticas en modo completo. Con condiciones idénticas, dev y producción coincidieron. También se reprodujeron y corrigieron el salto de scroll al montar espaciadores tras recargar, el indicador desincronizado después de `refresh` y la restauración de una escena fijada al regresar con Atrás.

Cambios en `cinematic-home.tsx`, `home-motion.ts`, `scenes.ts`, `motion.css`, icono de aplicación y `tests/motion.spec.ts`. Vista previa de movimiento explícita, no persistente y exclusiva de loopback (`/?motion=full`); `/` mantiene el comportamiento accesible. Sin cambios al diseño ni a las timelines visuales.

Validación: lint, typecheck, build y 15/15 E2E aprobados. Comprobación adicional en el Chrome instalado contra el servidor dev de `localhost:3000` y el build en `:3267`: rueda en ambos sentidos, tema, recarga, Atrás, navegación a Inicio, registro **7 → 0 → 7** sin duplicados. [Guía manual, diagnóstico, mediciones y video directo](qa/auditoria-localhost/README.md).

## Fase 3.2 — Activación desde la raíz

Eliminada la excepción local por URL. `cinematic-home.tsx` escucha directamente `prefers-reduced-motion: reduce`, sin `useSearchParams` ni `Suspense`; sigue cancelando importaciones pendientes y desmontando las escenas cuando cambia la preferencia. En `home-motion.ts`, Lenis siempre respeta esa preferencia. Se conservaron las timelines, los breakpoints y la restauración de scroll de la entrega anterior.

**Diagnóstico de Windows:** la API `SPI_GETCLIENTAREAANIMATION` devolvió `0` en una consulta exitosa; Chrome recibió `reduce` sin emulación. No se cambiaron ajustes del sistema. [Guía de Windows y Chrome](qa/fase-3.2/README.md).

**Validación:** lint, typecheck, build y **16/16 E2E** aprobados. Comprobación adicional sobre `/` sin parámetros en dev (`:3000`) y producción (`:3267`): Chrome con ventana, rueda, ambas preferencias, tema, recarga y Atrás. Con movimiento permitido se observó el mismo recorrido que en el video de referencia y registro de triggers **7 → 0 → 7**. Con movimiento reducido no hubo pins ni Lenis. [Grabación desde la raíz](qa/fase-3.2/raiz-rueda.webm) y [mediciones](qa/fase-3.2/dev-vs-start.json).

## 2026-11-20 — Fase 4.1: infraestructura Firebase

- SDK web modular Auth/Firestore y Admin SDK Node.js, separados por frontera de importación y con inicialización perezosa. Validadores Zod públicos/privados, comprobación local de PEM y coincidencia de project ID. La home conserva su contenido editorial y el build prerenderiza las cinco páginas públicas.
- `src/lib/firebase/`: configuración, adaptadores, contratos de colecciones y consultas publicadas. `src/lib/auth/`: intercambio de ID token por cookie y guardas de servidor. `src/app/api/admin/session/route.ts`: sesión; `src/app/admin/(protected)/layout.tsx`: base de protección, sin UI.
- `firestore.rules`, `firestore.indexes.json`, `firebase.json`: acceso público sólo a documentos publicados, campos acotados, registro de membresía privado e inaccesible desde clientes, fallback denegado. Rol comprobado en servidor y reglas contra `users/{uid}`, no contra datos del navegador.
- `package.json`, lockfile, `.gitignore`, `.env.example`, `scripts/check-firebase.mjs`, `qa/firebase/rules.test.mjs`, `tests/admin-session.spec.ts`, `README.md` y [guía Firebase](FIREBASE.md). Override transitivo acotado; `npm audit --omit=dev`: 0 vulnerabilidades reportadas.
- **Resultados locales:** `npm run lint`, `npm run typecheck` y `npm run build` aprobados. `npm run test:firestore`: **6/6** en emulador con Java 21 temporal, sin cuentas de Auth reales. `npm run test:e2e`: **18/18**, incluidas dos pruebas de frontera de sesión. Se corrigió la comparación de Origin con el Host original para aceptar loopback legítimo sin confiar en `X-Forwarded-Host`.
- **Configuración:** tras completar el titular las cuatro variables web en `.env.local`, se repitió `npm run firebase:check`: código 0, configuración web y Admin válidas localmente y project ID coincidentes. `.env.local` sigue ignorado por Git. El comando no comprueba credenciales contra IAM/Auth reales.
- **Punto de parada:** infraestructura 4.1 implementada. Pendientes la autorización, aplicación de reglas/índices, membresía de una cuenta real y smoke test remoto. No hubo deploy, cambios de datos reales, commits ni sincronización Git.

## Fase 4.2 — Preparación local (registro previo al inventario)

`npm run firebase:check` pasó para Web y Admin. `npm run firebase:plan -- --project tucs-app` identificó `tucs-app/(default)` y el manifiesto local sin contactar el proyecto. **Clasificación como desarrollo pendiente de confirmación del titular**; no se ha inventariado el estado remoto ni se presume que falten los tres índices.

Se revisaron reglas, índices, flujo Email/Password y cookie. `scripts/firebase-ops/` prepara inventario, comprobación del ruleset activo, bootstrap transaccional create-only (una cuenta existente y verificada, dos documentos, sin modificar Auth) y smoke con entrada oculta. `/admin` expone sólo una sonda de sesión (204 autorizado, 401 sin sesión), no un CMS. Las escenas públicas no cambiaron.

**Validación local:** lint y typecheck sin errores, build de producción aprobado, **7/7** casos en Firestore Emulator (incluidas dos solicitudes concurrentes al primer alta y rechazo de reactivación), **18/18 E2E**. No se ejecutaron `--inventory`, deploy, `--apply` ni el smoke real. El proyecto demo del emulador es independiente.

**Punto de parada inicial:** confirmación del destino y autorización para operar. Ver la actualización siguiente y el [manifiesto, comandos y prueba posterior](FIREBASE.md#42--activación-del-proyecto-único-tucs-app).

## 2026-11-20 — Fase 4.2: inventario y respaldo reales; deploy bloqueado por IAM

El titular confirmó **un único proyecto definitivo, `tucs-app`, compartido por desarrollo y producción**, y autorizó únicamente reglas e índices aunque se interrumpa el acceso de apps anteriores. Las pruebas futuras de escritura deben usar el emulador; las pruebas reales deben minimizar lecturas, evitar mutaciones innecesarias y no crear cuentas o fixtures. Bootstrap y sesión real siguen fuera del alcance de esta ejecución.

- `npm run firebase:check` aprobado. `npm run firebase:plan -- --project tucs-app --inventory --backup` validó la base `(default)` de tipo Native en `southamerica-east1`, un ruleset activo distinto del local y un índice compuesto preexistente; los tres índices aprobados faltaban.
- Respaldo de configuración escrito y releído con SHA-256; ubicación, digest y referencia de restauración en [docs/FIREBASE.md](FIREBASE.md#42--activación-del-proyecto-único-tucs-app). La identidad disponible puede leer los recursos, pero la compilación remota respondió 403. Faltan `firebaserules.rulesets.test` y `datastore.indexes.create`, y no hay operador autenticado en el CLI.
- Se detuvo antes de publicar o crear índices. Inventario final: sigue activa `32e64a63-caec-489c-a93d-1274bee264bf`, sin ninguno de los tres índices nuevos. No se escribieron ni eliminaron documentos, usuarios, índices o membresías en el proyecto real. Sin commits ni pushes. Cambios locales: operación de respaldo en `scripts/firebase-ops/preflight.mjs` y documentación. Lint, typecheck y build aprobados; **7/7** pruebas en emulador y **18/18** E2E.

## 2026-11-20 — Fase 4.2: reglas publicadas e índices listos

- Con el operador autenticado en Firebase CLI 15.37.0, se verificaron los hashes y el respaldo previo y se desplegaron sólo `firestore:rules,firestore:indexes` en `tucs-app/(default)`, sin `--force`. El comando completo y los respaldos están en [la guía Firebase](FIREBASE.md#42--activación-del-proyecto-único-tucs-app).
- `npm run firebase:plan -- --project tucs-app --inventory` confirmó el ruleset activo `deaa62f8-5051-48ae-b866-ead904373cdd`, idéntico al local. Los tres índices nuevos pasaron de `CREATING` a `READY`. El índice anterior conservó su ID y definición.
- Lecturas anónimas reales en `projects` y `services`: `published` permitió listas vacías (200); `draft` y las consultas sin filtro fueron denegadas (403). El simulador remoto comprobó **7/7** expectativas sobre las reglas activas. Se ajustó `scripts/firebase-ops/smoke.mjs` al formato de error de `runQuery` observado.
- Validación local: `npm run lint`, `npm run typecheck`, `npm run build`, `npm run test:firestore` (**7/7**, emulador) y `npm run test:e2e` (**18/18**) aprobados. No se escribieron documentos de prueba en el proyecto real.
- El despliegue autorizado queda cerrado. Para habilitar y probar el primer acceso administrativo, falta que el titular identifique y autorice el UID de una cuenta existente. No se ejecutó el bootstrap ni se modificó Auth.

## 2026-11-20 — Fase 4.2: alta de primer administrador bloqueada

- `npm run firebase:plan -- --project tucs-app --inventory` confirmó la fuente aprobada en la release activa y los tres índices `READY`.
- Prechequeo sin escrituras en `(default)`: lectura de existencia de `_ops/firstAdmin` negativa; consulta agregada `users.where("role", "==", "admin").limit(1).count()` positiva. El bootstrap exige que **ambas** comprobaciones sean negativas, independientemente de que una membresía esté activa o inactiva.
- Se recibió `UID_AQUI`; no se identificó una cuenta del titular ni se verificaron proveedor, correo o estado en Auth. Sin `--apply`, escrituras ni cambios en Auth. No se ejecutó el smoke autenticado ni se solicitaron credenciales. Pendiente: UID exacto para verificar si ya tiene membresía activa. Detalle en [la guía del primer administrador](FIREBASE.md#2-primer-administrador-autorización-separada-por-uid).

**Verificación con el UID exacto (2026-11-20):** cuenta localizada en Auth, habilitada, con Email/Password y correo **no verificado**. Lectura acotada de `users/{uid}`: documento ausente. Se reconfirmaron por separado la existencia de otra membresía administrativa, la ausencia del cerrojo y la coincidencia de las reglas activas. No se aplicó el bootstrap, no se modificó ninguna cuenta o documento y no se ejecutó el smoke de sesión. Pendientes: verificar el correo y obtener autorización específica para un administrador adicional.

**Aclaración del inventario (2026-11-20):** la búsqueda por correo identificó la misma cuenta de Auth del titular. Los tres registros `admin` existentes usan correo como ID, carecen de `active` y son de mayo de 2025; ninguno cumple el modelo actual. Se comprobó IAM sin escrituras. Se propuso crear exclusivamente la membresía por UID de la cuenta existente, con precondición de inexistencia y verificación del buzón. [Alcance exacto y pasos de verificación](FIREBASE.md#2-primer-administrador-autorización-separada-por-uid). Propuesta no ejecutada.

## 2026-11-20 — Fase 4.2: cuenta de pruebas con membresía sólo local

El titular conserva la cuenta Email/Password y su UID. La propuesta de membresía en el proyecto real queda sin ejecutar. Para desarrollar, `dev:cms-local` mantiene Firebase Auth real y usa Firestore emulado; `firebase:local-admin` no acepta destinos reales ni sobrescribe documentos. Se preparó la operación de un solo documento y se ejecutó **sólo su plan offline** para el UID del titular. No se creó esa membresía, no se inició sesión real y no se modificaron los registros históricos.

Archivos: `scripts/firebase-ops/{local-dev,local-membership,admin-email,admin-email-flow}.mjs`, `src/lib/firebase/{local-cms,admin,client}.ts`, `src/lib/auth/{admin-session,client-session}.ts`, scripts npm y pruebas en `qa/firebase/`. El futuro cambio de correo desde Configuración usa autenticación reciente y verificación del nuevo buzón; no forma parte del alta local. [Procedimiento y alcance](FIREBASE.md#desarrollo-del-cms-con-la-cuenta-existente).

Verificación: lint, typecheck y build aprobados. Pasaron 8/8 pruebas en el emulador con identidades de prueba, incluidas creación local y negativa a reactivar; 2/2 de aislamiento de entorno y comprobación de correo; y 18/18 E2E sobre el build de producción. Pendiente: autorización específica del `create` local y prueba de sesión con las credenciales del titular en su terminal.

## 2026-11-20 — Alta local ejecutada e inicio de la fase 5: acceso y panel

- Con autorización expresa se ejecutó `firebase:local-admin -- --project demo-tucs-local --uid UID_APROBADO --apply` en `127.0.0.1:8086`. La lectura posterior confirmó `admin`, `active: true` y timestamp del emulador. Comparación de sólo lectura en `tucs-app` antes y después: sin membresía para ese UID, sin cerrojo y las mismas tres versiones de los registros heredados. [Comprobaciones y límites del perfil](FIREBASE.md#desarrollo-del-cms-con-la-cuenta-existente).
- Se inició `npm run dev:cms-local`. La cuenta de Auth, su proveedor, la configuración Email/Password y los permisos de emisión de sesión se verificaron sin login. Comprobación HTTP local sin cookie: `/admin/login` 200, `/admin` 307 hacia el login, `/api/admin/session` y `/api/admin/access` 401. No se introdujeron credenciales ni se creó una sesión del titular.
- `src/app/admin/`, `src/components/{admin,ui}/`, `src/lib/auth/admin-session.ts`: login Email/Password, cierre de sesión y panel protegido. Los recuentos de proyectos y servicios publicados se calculan en servidor tras validar la membresía; un fallo de consulta no se presenta como cero. La sonda HTTP se trasladó a `src/app/api/admin/access/route.ts`; se adaptaron el smoke y `tests/admin-session.spec.ts`. `next dev` añadió su bloque de instrucciones a `AGENTS.md`.
- Pasaron lint, typecheck, build, 2/2 pruebas del perfil y 19/19 E2E. El caso de credenciales rechazadas intercepta Identity Toolkit, sin llamadas de login reales. En el formulario de login local: sin desborde ni infracciones axe A/AA detectadas en el contenido principal a 390 y 1440 px. No se ejecutó `test:firestore` contra el emulador reservado para el titular.
- Pendiente de comprobación interactiva: iniciar sesión con la contraseña real, ver el panel y cerrar sesión. Siguiente entrega de desarrollo: edición de proyectos y servicios. Sin commits, pushes ni cambios en Firebase real.

## 2026-11-20 — Fase 5.2, entrega 1: espacio editorial y métricas

- El titular confirmó el login real con la cuenta existente, acceso al panel y regreso a `/admin/login` al cerrar sesión. Es una verificación manual del titular; no se compartieron credenciales.
- Revisados `panel_control.png`, contratos, reglas e índices. `src/app/admin/`, `src/components/admin/catalog-nav.tsx` y `src/lib/cms/`: estructura protegida con navegación activa, encabezado de entorno, sidebar que se convierte en navegación en móvil y catálogos paginados. El dashboard cuenta proyectos/servicios por estado desde Firestore; distingue colección vacía y error de lectura.
- `npm run lint`, `npm run typecheck`, `npm run build` y `npm run test:e2e` aprobados (**20/20**), incluido el rechazo de entrada anónima a ambos catálogos. Sin escrituras en Firebase real.

## 2026-11-20 — Fase 5.2, entrega 2: edición de proyectos y servicios

- En `/admin/proyectos` y `/admin/servicios` se puede crear una ficha, editarla, destacar proyectos, elegir precios fijos/desde/a cotizar, publicar, volver a borrador, archivar y cambiar el orden. El slug se sugiere al escribir el título, se puede ajustar antes del alta y después es inmutable. Orden ascendente por `sortOrder`, con desempate por slug y páginas de 20. El dashboard refleja los estados guardados en el entorno; la home pública sigue con su contenido editorial anterior.
- `src/components/admin/{workspace,catalog-form}.tsx`, rutas `[catalog]/nuevo` y `[catalog]/editar/[slug]`, `src/lib/cms/{catalogs,overview,read,schema,store}.ts` y `src/app/api/admin/catalog/[catalog]/route.ts`. El layout compartido separa navegación, entorno y contenido para poder añadir módulos globales, medios y cuenta. Las opciones del panel claro/oscuro no modifican el tema público.
- Zod valida en el formulario y en servidor. El endpoint acepta sólo el mismo origen, exige sesión y perfil local, y obtiene Firestore desde el adaptador exclusivo de loopback. La transacción comprueba la membresía activa, impide duplicados o cambios sobre versiones obsoletas, conserva la fecha de alta y asigna la fecha de actualización del servidor. No hay API cliente de roles. Sin dependencias nuevas.
- Validación de la entrega: `npm run lint`, `npm run typecheck`, `npm run build` aprobados; `npm run test:e2e`: **21/21**. `npm run test:cms`: **3/3** en emulador efímero separado (`demo-tucs-editorial`, `127.0.0.1:8156`) con reglas del repo: publicación, orden, vuelta a borrador, recuentos, conflictos, modalidad/moneda, validación y denegación tras revocar acceso. `qa/firebase/editorial.test.mjs`, `firebase.editorial-test.json` y `tests/admin-session.spec.ts`. La instancia del titular en `:8086` no recibió fixtures. Las pruebas del endpoint en el build cubren denegaciones; los guardados positivos se probaron en la capa de escritura contra el emulador, no con la contraseña real del titular.
- Comprobación de presentación en Chromium con HTML de los componentes y CSS del panel, sin sesión ni credenciales: navegación activa y formulario de servicio a 360, 390 y 1280 px, en claro y oscuro; sin desbordes ni infracciones axe WCAG A/AA detectadas. Próxima comprobación manual: crear una ficha desde el panel local y revisar su posición después de editarla. Contenido global, multimedia y configuración siguen como entregas posteriores.

## 2026-11-20 — Diagnóstico inicial del guardado de proyectos

- El log de `next dev` confirmó tres `POST /api/admin/catalog/proyectos` con **503** (1803, 366 y 345 ms). El `catch` anterior devolvía el mismo texto si fallaba la verificación de la cookie, la apertura del store o la transacción; no registraba la excepción. No quedó un error de Firestore atribuible a esos tres requests. La advertencia de búsqueda de metadatos también aparece en ejecuciones exitosas: por sí sola no explica el 503.
- En `demo-tucs-local` (`127.0.0.1:8086`) se releyó la membresía del titular: `role: admin`, `active: true`. El slug reportado estaba ausente; no se intentó crearlo ni actualizarlo. El payload original pasó el esquema estricto. En ese mismo emulador se comprobó `tx.getAll` y se preparó `tx.create` con ambos `serverTimestamp()` para otro slug, con rollback intencional antes del commit.
- Con `demo-tucs-editorial` en `:8156`, el store compilado por Turbopack guardó una ficha aislada. En una instancia de QA de `next dev`, con el código del handler, la guarda de sesión y el store editorial y adaptadores de Auth/Firestore apuntados exclusivamente a emuladores, un POST autenticado con `version: null`, `status: published`, `sortOrder: 0` y `featured: true` devolvió **204**. Se releyó el documento con timestamp. Esta prueba no usa la cookie del titular ni demuestra que su 503 se haya corregido.
- Cambio de diagnóstico en `src/app/api/admin/catalog/[catalog]/route.ts`: etapa, código de SDK, tipo y frames en servidor; referencia de correlación en la respuesta. Se mantienen origen, sesión, validación, membresía y control de versiones. Nueva prueba de regresión en `qa/firebase/editorial.test.mjs`. Lint, typecheck y build aprobados; **4/4 integraciones y 21/21 E2E**. Ninguna escritura en Firebase real ni cambio en la web pública.
- En ese punto faltaba un intento de la sesión afectada con referencia de correlación. El resultado y la corrección se registran a continuación.

## 2026-11-20 — Guardado editorial: 503 reproducido, corregido y verificado

- La referencia `f1fd8be6-6464-42a6-8127-b4c99c091fb6` correspondió a un **HTTP 503** (513 ms), `TypeError` en la llamada a `getLocalEditorialStore()` del POST, etapa `abrir emulador`. La sesión y la lectura de membresía ya habían pasado. Todavía no se había entrado en `saveLocalEntry`, ni enviado un commit, ni serializado timestamps.
- **Causa y reproducción:** en el servidor de desarrollo coexistían chunks de Turbopack que registraban el mismo módulo `src/lib/firebase/admin.ts` con exportaciones distintas. El chunk anterior de `/api/admin/session` registraba sólo `getAdminAuth` y `getAdminFirestore`. Al cargarlo primero y después cargar el chunk del catálogo con el runtime de la aplicación se reprodujo `TypeError: admin.getLocalEditorialStore is not a function`. Una ejecución nueva sin ese orden de carga no reproducía el fallo.
- **Corrección:** `src/lib/firebase/local-editorial-store.ts` es ahora el punto de entrada exclusivo de la escritura. El POST lo importa directamente; `src/lib/firebase/admin.ts` comparte ese cliente para lecturas locales. El adaptador comprueba el perfil en cada llamada, incluso con un cliente existente, y no tiene salida hacia una base real. No se modificaron la validación, los controles de origen/sesión/membresía ni la transacción. Con el chunk anterior cargado primero, la nueva función estuvo disponible y leyó la membresía en `:8086`.
- **Confirmación:** con Auth y Firestore emulados en `demo-tucs-editorial`, un POST autenticado de alta devolvió **204**, la relectura confirmó los campos y los dos timestamps, y repetir la creación devolvió **409**. En la instancia de trabajo en `:3000`, tras la corrección y **antes de reiniciar Next**, el log registró dos POST **204** para `prueba`, con navegación al listado y al editor entre ambos. `projects/prueba` existe en el emulador de trabajo con ambos timestamps; `projects/maderas-caballero` seguía ausente. Tras reiniciar sólo Next: login **200**, guardado sin cookie **401**, misma membresía activa. El emulador de trabajo siguió en ejecución.
- `npm run lint`, `npm run typecheck`, `npm run build`, `npm run test:firebase-profile` (**2/2**), `npm run test:cms` (**4/4**) y `npm run test:e2e` (**21/21**) aprobados. No se modificaron Firebase real ni la web pública. Sin commits ni pushes.

## 2026-11-20 — Home: GSAP también arranca con movimiento reducido

- `cinematic-home.tsx` monta el motor al hidratar `/`. Antes, el `return` previo al import dejaba la página completamente estática. Ahora `home-motion.ts` usa las media queries para adaptar escenas ya inicializadas; el cambio en vivo revierte el contexto anterior. No hay controles ni parámetros de activación.
- `scenes.ts`: la coreografía completa de escritorio conserva SplitText, flotación y parallax, Lenis, escalera y pila fijadas. Con `reduce` se monta una variante de menor amplitud con entrada de título/laptop, paneles, servicios, planes, proceso y contacto animados sobre scroll nativo, sin pins. Se mantienen las condiciones de tamaño, puntero, espacio disponible y desborde de galería.
- En el Chrome instalado, en desarrollo y con la preferencia **real** de Windows (`reduce`), `/` alcanzó `ready/reduced`, se observaron cinco palabras y frames de entrada del título y la laptop (opacidades .65/.70 → 1). La rueda cambió la opacidad de la órbita y se activaron pasos del proceso. Al pasar a movimiento completo se observaron dos pins y Lenis sin duplicar SplitText. Sin errores de JavaScript en el recorrido.
- `npm run lint`, `npm run typecheck`, `npm run build`: aprobados. `npm run test:e2e`: **22/22** sobre `next start`, incluidas la entrada automática y la respuesta al scroll de servicios, planes y contacto con `reduce`, y la escalera/pila reversibles en escritorio. Pruebas en `tests/motion.spec.ts`; instrucciones actuales en `README.md` y [guía de motion](qa/fase-3.2/README.md).

## Home — Corrección de la apariencia estática en Chrome con movimiento reducido

- El motor se inicializaba, pero en escritorio `reduce` heredaba la composición compacta: cortina de 16 px, tarjetas en una fila con 3 px de recorrido y sin pila. Comprobar únicamente que cambiaba un `transform` no detectaba este problema visual.
- `home-motion.ts`, `scenes.ts`, `motion.css` y `sections.tsx`: separadas las dimensiones de escritorio del permiso para fijar secciones. En `reduce` hay revelado del titular por palabras, cinco máscaras sobre la placa decorativa y relevo de tarjetas opacas con indicador sincronizado en el scroll nativo. El perfil completo conserva sus dos pins. Las tarjetas aún ocultas no interceptan el puntero. Sin controles adicionales.
- En Chrome instalado, `1440 × 900`, preferencia real de Windows sin emular: placa de `595 × 243` px, cinco servicios observados al bajar con rueda y retroceso al anterior. [Grabación de la home en desarrollo](qa/home-motion/home_hero_paneles_servicios.webm). Se revisaron fotogramas del recorrido. En el build de producción, la prueba comprueba geometría de la cortina, máscaras diferentes y que el título de cada tarjeta esté físicamente en primer plano, también al volver hacia arriba.
- Pasaron `npm run lint`, `npm run typecheck`, `npm run build` y **23/23 E2E**. Ningún cambio en Firebase, CMS ni administración.

## Home — Restauración selectiva de la coreografía 3.1

- Auditoría de `git log --all`, reflog, registro de fases y grabaciones 3, 3.1, `raiz-rueda.webm` y `home_hero_paneles_servicios.webm`. Git no contiene las escenas de estas fases. La rama completa aún estaba presente y coincidía con la evidencia histórica; no se restauró un commit ni se reinterpretó el diseño.
- Recuperados SplitText, flotación/parallax, «Diseño × Desarrollo» a gran escala, escalera panorámica fijada y pila reversible de superficies opacas en profundidad. Se retiraron las máscaras de la placa, el relevo sin pin y otras ramas sustitutivas. El criterio de geometría y puntero sigue siendo el original; `/` ya no usa la preferencia del SO para sustituir la coreografía. Continúan las mejoras posteriores de cleanup, relectura de posiciones y foco.
- Comparación con la referencia: a 1424 × 805 los offsets de los paneles a 615 px coinciden con el registro histórico y el relevo llega a Sistemas a medida en 2280 px y vuelve a Ecommerce en 2040 px. A 1440 × 900: **468 / 1260 px** de recorrido y **124,5 px** del header a la tercera tarjeta (referencia: 125 px). [Auditoría visual y grabación restaurada](qa/home-motion/README.md).
- Lint, typecheck y build aprobados. **23/23 E2E** con `npm run test:e2e -- --workers=2`, incluida la geometría histórica de la escalera, la profundidad, el scroll inverso, ambas preferencias, la navegación y la galería aislada. Chrome instalado con preferencia nativa `reduce` validó la raíz en desarrollo sin emulación. Sin cambios en Firebase o CMS, commits ni pushes.

## Cinematic Experience 2.0 — Tecnologías y salida hacia Proceso

- Grabación de referencia capturada antes de editar. La entrega suma sólo el laboratorio orbital y su transición final: SplitText por líneas, retícula, giro 3D de las cinco tecnologías, acercamientos individuales, luz/tilt en capa interna y trazo SVG hasta el nodo Estrategia. A 1424 × 805: 1489 px de pin; los recorridos existentes de Escalera/Servicios se mantienen en 419/1159 px. En móvil, trayectoria vertical tridimensional con scroll nativo.
- `src/components/animations/{home-motion,technology-scene}.ts`, `src/components/website/home/{sections,technology-lab}.tsx`, `src/app/(public)/{page.tsx,technology.css}` y `tests/motion.spec.ts`. No se tocó el módulo de escenas anteriores ni la coreografía de Proceso, Firebase o CMS.
- Lint, typecheck, build y **24/24 E2E** sobre producción (`npm run test:e2e -- --workers=2`). En Chrome se revisaron los cinco relevos en ambos sentidos, separación de pins y salida con el trazo completo. [Videos antes/después y notas de revisión](qa/cinematic-2/README.md). Pendiente de aprobación visual antes de implementar la nueva escena de Proceso.

## Registro por fase
| Fase | Estado | Validaciones | Bloqueos |
|---|---|---|---|
| 0 — Auditoría y protección Git | Completada | inventario, decisión del titular, configuración de entorno | — |
| 1 — Bootstrap y hero inicial | Completada | lint, typecheck, build y E2E | — |
| 2 — Home estática | Aprobada como base estructural | lint, typecheck, build, 8 E2E, capturas | — |
| 3 — Motion GSAP | Aprobada técnicamente | lint, typecheck, build, 13 E2E, video y capturas | — |
| 3.1 — Refinamiento visual | Implementada y verificada | lint, typecheck, build, 14 E2E y comparativa Dark/Light | revisión visual del titular |
| 3.2 — Activación cinematográfica predeterminada | Implementada y verificada | dev/start en `/`, ambas preferencias y 16 E2E | — |
| 4.1 — Infraestructura Firebase | Implementada y validada localmente | entorno web/Admin, reglas, API de sesión, lint, tipos, build y E2E | — |
| 4.2 — Activación Firebase | Membresía creada y verificada sólo en el emulador | lecturas antes/después, Auth/IAM; login, panel y logout confirmados manualmente por el titular | — |
| 5 — CMS | Login confirmado; fase 5.2 con dashboard y catálogos editables en emulador | lint, tipos, build, 21 E2E y 3 integraciones editoriales | revisión de formularios por el titular; contenido global, medios y configuración pendientes |
| 6 — Contacto e interiores | Pendiente | formulario y páginas dinámicas | datos autorizados |
| 7 — QA y producción | Pendiente | auditorías, despliegue y dominio | autorización |

Actualizar este documento con fecha, cambios, pruebas y pendientes al terminar cada fase.
