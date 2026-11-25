# B1 · Publicación de Proyectos desde el CMS

## Contrato y transición no destructiva

El inventario previo del emulador de desarrollo `demo-tucs-local` encontró cero documentos en `projects`. No se leyó la base real. La compatibilidad se comprobó con registros heredados aislados en el emulador de pruebas.

- `projects/{slug}` conserva la identidad, los campos publicados, el orden y el estado. Un alta sólo reserva el slug con un documento no público, sin título ni resumen. No requiere una segunda colección de catálogo.
- El borrador vive en `projects/{slug}/editorial/draft` y su lectura/escritura por SDK web está denegada, incluso para admins. El panel usa la sesión y el servidor. Guardar ediciones de una ficha publicada no toca el documento público.
- `POST /api/admin/catalog/proyectos` mantiene mismo origen, cookie revocable y validación Zod; acepta `save`, `publish` y `archive`. La transacción vuelve a comprobar la membresía activa y la versión de ambos documentos. Publicar materializa sólo campos públicos y consume el borrador promovido; archivar oculta la proyección y conserva ficha y borrador pendiente. No se elimina un proyecto.
- Las fichas previas válidas no se migran en lote. Las publicadas se leen como están; la primera edición guarda un borrador aparte. Las antiguas en borrador/archivo conservan sus campos hasta la publicación explícita. Para un estado/esquema no reconocido se bloquea la edición en vez de sobrescribir campos desconocidos. No hay cambio de slug ni de `createdAt`. Los cambios de reglas siguen siendo exclusivamente locales. La edición de Servicios conserva su contrato anterior.
- `/` y `/proyectos` renderizan en servidor con el perfil local activo. La consulta pide sólo campos públicos, filtra por `published` (y `featured` en Inicio), y ordena por `sortOrder` y slug, sin caché persistente ni build de datos. Una ficha no necesita imagen. Inicio enlaza a un fragmento real de `/proyectos`, no a una ruta de detalle inexistente. Una caída de Firestore se muestra por separado del estado vacío; no se sirve un borrador ni una versión retirada. El lector remoto no está habilitado en B1.
- La presentación editorial es provisional. Se conserva `.work-window` como ancla del relevo de Planes. El Gateway rechazado queda sin montaje, no se borra su trabajo y no se inicia Project Index ni Hero 2.0.

## Verificación y operación

- Uso interactivo: Firestore Emulator en `127.0.0.1:8086`; `npm run dev:cms-local` en `127.0.0.1:3000`, con la sesión existente si sigue vigente y la membresía del UID en el emulador. El agente no solicita ni usa la cuenta real. Reiniciar Firestore sin exportación puede perder los datos locales.
- `npm run test:cms` cubre las transacciones, proyectos heredados, proyección frente al borrador, reglas, concurrencia y contrato de Servicios.
- `npm run test:projects:e2e` arranca Auth y Firestore aislados con `demo-tucs-projects`. Usa el login de la app y su cookie con un usuario sintético de Auth Emulator, no una cookie falsa ni el Auth real. Puertos locales: Next `3277`, Firestore `8177`, Auth `9177`. Con esos puertos libres y **sin** levantar Firestore: `TUCS_PROJECTS_OUTAGE=1` (variable de entorno) y `npx playwright test --config qa/firebase/playwright.projects.config.ts` para reproducir la caída.
- Resultados: `lint`, `typecheck` y `build` OK; `test:e2e -- --workers=2` **39/39**; `test:cms` **5/5**; `test:firebase-profile` **3/3**; navegador aislado **2/2** (publicación completa y caída). En el perfil híbrido, `/` y `/proyectos` devolvieron 200 con `no-store` y el admin sin cookie devolvió 307 a `/admin/login`.

## Evidencia de publicación

- [Editor](proyectos-b1/proyectos_panel_borrador_privado.png): la versión pública todavía dice «Taller»; «Taller revisado» entra al sitio sólo al republicar.
- [Catálogo administrativo](proyectos-b1/proyectos_panel_catalogo.png): tres fichas publicadas en orden `1`, `10`, `15`.
- [Inicio](proyectos-b1/proyectos_home_publicada.png): sólo las dos fichas destacadas, ordenadas y sin imagen.
- [Archivo público](proyectos-b1/proyectos_archivo_publicado.png): las tres fichas publicadas, incluida la no destacada.

Las fichas son sintéticas y sólo se crearon en `demo-tucs-projects`. La prueba termina archivándolas y comprueba ambas vistas vacías. La instancia interactiva `demo-tucs-local` tenía cero proyectos y cero membresías activas; no se creó una membresía ni se inició sesión en Firebase real. Para probar con la sesión del titular hace falta una membresía local para su UID aprobado.

## Archivos

- Persistencia y consultas: `src/lib/cms/{projects,public-projects,read,schema,store}.ts`, `src/lib/content/{home,projects}.ts`, `firestore.rules`.
- Panel: `src/components/admin/project-form.tsx`, altas/listado/edición en `src/app/admin/(protected)/[catalog]/` y `src/app/api/admin/catalog/[catalog]/route.ts`.
- Sitio: `src/app/(public)/{layout,page,proyectos/page}.tsx`, `projects.css`, `src/components/website/{project-list,home/sections}.tsx` y el desmontaje del Gateway en `src/components/animations/home-motion.ts`.
- QA: perfiles Firebase en `src/lib/firebase/`, guard compartido de sesión y endpoint, `firebase.projects-test.json`, `qa/firebase/`, `tests/motion.spec.ts`, `next.config.ts`, `eslint.config.mjs` y `package.json`.
