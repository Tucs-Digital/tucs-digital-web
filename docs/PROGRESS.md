# Seguimiento de implementación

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
