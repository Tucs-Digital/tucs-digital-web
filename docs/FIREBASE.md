# Firebase · Infraestructura y activación

**C2 · Proyectos, Servicios y Planes en emulador.** Con `npm run dev:cms-local`, `/`, `/proyectos`, `/servicios` y sus detalles consultan las proyecciones publicadas desde servidor. El perfil normal y el build no consultan esos catálogos en Firebase real. C2 añade `/admin/planes` en el perfil local y los precios enlazados en la home y en Servicios. Los cambios actuales de reglas e índices sólo se prueban localmente; no se desplegaron a `tucs-app`. Ver [Proyectos](qa/cinematic-3/proyectos-b2.md), [Servicios](qa/cinematic-3/servicios-c1.md) y [Planes](qa/cinematic-3/planes-c2.md).

El SDK web se inicializa sólo al llamar a un adaptador desde el navegador. El Admin SDK vive exclusivamente en servidor. Compilar la aplicación no abre una conexión ni crea colecciones en Firebase.

## Variables y entornos

**Públicas, necesarias para usar el SDK web**. En Firebase Console → Configuración del proyecto → Tus apps → la app web → Configuración del SDK, copiá los valores del mismo proyecto en `.env.local`:

- `apiKey` → `NEXT_PUBLIC_FIREBASE_API_KEY`
- `authDomain` → `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` (hostname, sin protocolo)
- `projectId` → `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `appId` → `NEXT_PUBLIC_FIREBASE_APP_ID`

Estos identificadores están diseñados para el navegador: la API key web no otorga permisos de Firestore. No hacen falta `storageBucket`, `measurementId` ni datos de mensajería para esta fase.

**Privadas, necesarias en el runtime Node.js:** `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`. Usar una cuenta de servicio dedicada con los permisos mínimos para consultar usuarios de Auth, emitir/verificar cookies y leer la membresía en Firestore. No usar una cuenta Owner. El PEM admite saltos de línea reales o `\n` literales; no codificarlo como JSON completo ni agregarlo al repositorio.

`npm run firebase:check` carga `.env.local`, valida cada grupo, comprueba que ambos project ID coincidan si están declarados y analiza la clave RSA **sin conectarse a Firebase**. Si falta una variable o el formato es inválido, sale con código 1 y muestra los nombres afectados, nunca el contenido. El formato válido de una clave no demuestra que esté vigente ni que tenga permisos IAM.

En Vercel, definir las cuatro variables públicas **antes del build**, y las tres privadas como variables de servidor del entorno correspondiente. Usar HTTPS y autorizar el dominio de la app en Authentication. **TUCS utiliza un solo proyecto real, `tucs-app`, tanto en desarrollo como en producción.** Preview, Production y localhost no aíslan documentos ni usuarios si apuntan a ese ID. Separar las variables de Vercel por entorno sin cambiar el destino decidido por el titular. Un cambio en `NEXT_PUBLIC_*` requiere recompilar. No configurar hosts de emulador en ese runtime: el adaptador Admin rechaza mezclarlos con credenciales reales.

## Archivos y modelo inicial

- `src/lib/firebase/client.ts`: `getClientAuth()` y `getClientFirestore()`, con `client-only`; `admin.ts` y `admin-config.ts`: credencial y servicios Admin con `server-only`. Cada SDK reutiliza su app nombrada en su propio registro, también al recargar módulos localmente.
- `src/lib/firebase/collections.ts`: contratos de documentos. `published.ts`: referencias y consultas públicas client-only; no ejecuta una lectura al importar el módulo. B1 no usa esos helpers para SSR.
- `projects/{slug}`: `title`, `summary`, `featured`, `sortOrder` y campos de publicación. El identificador es el slug único.
- `services/{slug}`: `name`, `summary`, `sortOrder`, `priceMode`, `amountMinor`, `currency` y campos de publicación. En `quote`, importe y moneda son `null`. En `fixed`/`from`, el importe es un entero no negativo en unidades menores, con moneda de tres letras.
- `plans/{slug}`: `serviceSlug`, `title`, `summary`, `inclusions`, `exclusions`, `sortOrder`, `featured` y los mismos campos de precio y publicación. Sólo el servidor lee esta colección, incluso para la web pública: así se oculta un plan cuando su servicio no está publicado.
- `siteSettings/global`: `name`, `description` y campos de publicación. Sólo contenido público; nunca secretos ni ajustes internos. No se permite listar ni eliminar este singleton desde el SDK web.
- `users/{uid}`: la membresía administrativa se identifica por **UID de Firebase Auth**, con `role: "admin"` y `active: true`. Ningún cliente puede leer, listar o escribir esta colección, ni siquiera un administrador.
- Campos comunes de contenido: `status` (`draft`, `published`, `archived`), `createdAt`, `updatedAt`. Usar `serverTimestamp()` para ambos al crear y sólo para `updatedAt` al actualizar. Las reglas mantienen `createdAt` inmutable y las claves de cada esquema están acotadas.

Firestore aplica reglas al **documento entero**, no oculta campos. Proyectos, Servicios y Planes separan su borrador privado en `{catalogo}/{slug}/editorial/draft` y publican sólo una proyección validada. El SDK web no escribe ninguno de estos catálogos en las reglas locales de C2. Configuración conserva su modelo anterior. No introducir notas internas ni borradores dentro de un documento publicado.

## Frontera de autorización

1. El futuro login llama a `signInAdmin(email, password)` (`src/lib/auth/client-session.ts`): Email/Password con persistencia en memoria. La contraseña va al SDK Auth; la app envía el **ID token**, no la contraseña, por `Authorization: Bearer` a `POST /api/admin/session`, sin incluirlo en la URL.
2. El handler Node valida origen, token Firebase (incluida revocación), login reciente de hasta 5 minutos y membresía activa leída con Admin SDK. No acepta un rol/UID declarado por el navegador. Sólo entonces emite una cookie de sesión de 8 horas `HttpOnly`, `SameSite=Strict`, `Path=/`, sin `Domain`; en producción es `Secure` con prefijo `__Host-`. El helper cierra la sesión transitoria del SDK web. La cookie del CMS no autentica llamadas directas al SDK web de Firestore.
3. `GET /api/admin/session` vuelve a verificar cookie, revocación y membresía; devuelve sólo UID y rol, con `no-store`. `DELETE` de mismo origen expira la cookie de ese navegador, no revoca todas las sesiones en otros dispositivos. `POST`/`DELETE` sin `Origin` o con origen ajeno se rechazan. Ausencia de sesión → `401`; falta de autorización → `403`; fallo de infraestructura → `503` genérico.
4. `src/app/admin/(protected)/layout.tsx` y la consulta de datos del panel aplican `requireAdminPage()`. `/admin` redirige a `/admin/login` sin sesión y presenta el panel a una cuenta autorizada. `GET /api/admin/access` mantiene la sonda privada para el smoke (`204` autorizado, `401/403` denegado, `503` si no puede verificar). Cada acción, handler o acceso a datos privados debe aplicar su propia autorización. El Admin SDK **no está sujeto a Firestore Rules**.
5. `firestore.rules` sólo permite lectura anónima de las proyecciones `published` de Proyectos y Servicios, y del singleton público de Configuración. Para listas usar `where("status", "==", "published")`: las reglas no son filtros. El registro activo de `users/{uid}` autoriza lectura editorial; la escritura web con esquema válido se conserva para Configuración. En las reglas locales de C2, Proyectos, Servicios y Planes se guardan y publican exclusivamente por transacción de servidor. Ni una cuenta autenticada sin registro, ni un claim de rol del cliente, ni una membresía inactiva otorgan acceso. Las demás colecciones y subcolecciones quedan denegadas.

## Validación local

```sh
npm run firebase:check
npm run test:firestore
npm run lint
npm run typecheck
npm run build
npm run test:e2e
```

`test:firestore` usa Java 21+ disponible en `PATH`, el CLI versionado indicado en el script y **únicamente** el emulador en `127.0.0.1:8086` con el proyecto `demo-tucs-local`. La primera ejecución puede descargar CLI/JAR. No se necesita `firebase login`. En `qa/firebase/rules.test.mjs` se prueban seis casos de reglas y uno de bootstrap, con identidades simuladas, sin crear cuentas de Auth. `tests/admin-session.spec.ts` comprueba denegaciones, `/admin` anónimo y logout sobre `next start`, sin presentar tokens reales.

Firebase web se mantiene en la rama 12 para el rango de Node del proyecto; el override de `@grpc/grpc-js` está limitado al transporte Node de `@firebase/firestore` para evitar la versión transitiva vulnerable. Verificar nuevamente el override con `npm audit` y el emulador al actualizar el SDK.

## Pendientes antes de usar el proyecto real

1. En este entorno, `npm run firebase:check` ya pasó para Web y Admin. Si se cambian las variables, repetir la validación y reiniciar `next dev` o recompilar. En Vercel hay que configurarlas por separado. `.env.local` está ignorado y no rastreado.
2. Revisar en consola permisos IAM, dominios de Auth, base Firestore `(default)` y reglas actualmente activas. Si ya hay documentos, comprobar que su estado y campos sean compatibles: desplegar reglas no limpia datos existentes y un documento marcado publicado debe ser íntegramente publicable.
3. Las reglas e índices de 4.2 ya se desplegaron mediante el CLI en `tucs-app`; ver el registro a continuación. Cambios futuros requieren autorización del titular. Este repositorio no incluye un deploy automático ni un alias de producción.
4. El titular o un operador IAM autorizado debe identificar en Auth una cuenta real y verificar su UID antes de aprovisionar `users/{uid}` desde un entorno confiable. Para retirar el acceso, desactivar la membresía; ante un incidente, revocar también refresh tokens/sesiones en Auth. No hay signup administrativo ni endpoint para cambiar roles.
5. Probar CRUD, cambios de rol, revocación, denegaciones de escritura, seeds y casos destructivos en `demo-tucs-local` mediante el emulador. Para `tucs-app`, preferir metadatos, consultas de lectura mínimas y evaluación de reglas sin escrituras. No usar documentos o cuentas reales como fixtures ni desactivar una cuenta para una prueba rutinaria. El smoke de Auth con una cuenta existente y su membresía requiere autorización separada; sigue pendiente.

## 4.2 — Activación del proyecto único `tucs-app`

**Destino confirmado por el titular y validado contra Firebase:** `projects/tucs-app/databases/(default)`, Firestore Native, región `southamerica-east1`. El titular autorizó reemplazar las reglas y crear los tres índices faltantes y aceptó el posible impacto en apps anteriores. No autorizó crear la primera membresía. No se creará otro proyecto.

### 1. Inventario y aprobación antes del despliegue

`npm run firebase:plan -- --project tucs-app` es offline. `--inventory` comprueba la base, identifica el ruleset en `releases/cloud.firestore`, compara su fuente y lista los índices. `--inventory --backup` además escribe la release, **todas las fuentes originales** del ruleset y el inventario de índices compuestos en un directorio local nuevo bajo `.firebase/backups/`, ignorado por Git. El script relee el respaldo y muestra su ruta y SHA-256; no guarda datos de Auth, documentos de negocio ni tokens. Conservar la copia en almacenamiento privado del operador. Si falta IAM, no existe la release o se recibe un error, detenerse; no ampliar permisos, crear bases ni habilitar APIs automáticamente.

Antes de publicar: inspeccionar las reglas activas frente al archivo local, respaldarlas, anotar el ID anterior y revisar qué contenido publicado o membresías quedarían accesibles con la nueva política. Tratar siempre este destino como producción. Si el inventario cambia el alcance, detenerse y volver a pedir aprobación. No copiar documentos privados ni fuentes de reglas remotas a logs.

**Primer intento (2026-11-20; registro histórico):**
- Ruleset activo en ese primer intento: `projects/tucs-app/rulesets/32e64a63-caec-489c-a93d-1274bee264bf`. Difiere de la política local. Respaldo verificado: `.firebase/backups/tucs-app-2026-11-20T05-40-42-131Z-SSrcis/firestore-before.json`, SHA-256 `a361e119ea4e4939ec23fd85c239b692b615109b31ee549f992cc37209e49b2c`. Este archivo es una copia de configuración, no un backup de la base. Una reversión futura usaría el ruleset anterior o la fuente de esta copia, sólo con autorización y previa comprobación de la release vigente.
- Había un índice compuesto preexistente; ninguno de los tres del manifiesto estaba creado. Consultas agregadas limitadas no encontraron coincidencias publicadas en `projects`, `services`, `siteSettings`, ni membresías `admin` activas en ese momento; no se descargó contenido de documentos para esa comprobación.
- El servicio de compilación Firebase Rules (`projects.test`) devolvió **403 PERMISSION_DENIED** antes de cualquier publicación o intento de crear un índice. `testIamPermissions` indicó que la identidad disponible no tiene `firebaserules.rulesets.test` ni `datastore.indexes.create`. El CLI no tenía sesión de operador. Un inventario posterior confirmó la misma release y los tres índices aún ausentes. **No se desplegó parcialmente.**
- El titular autenticó después una cuenta de operador en el CLI, sin ampliar los permisos de la cuenta de servicio de la web.

**Manifiesto propuesto:**
- Release `projects/tucs-app/releases/cloud.firestore`: publicar `firestore.rules` (SHA-256 normalizado LF `9dd9dce780a61653314804e84175a7f1e9ec065e80201e8d18db42a6c9304e69`). Cambia la política de acceso de toda la base; las rutas no modeladas quedan denegadas.
- Índices compuestos, alcance `COLLECTION`, campos ascendentes: `projects(status, sortOrder)`, `projects(status, featured, sortOrder)` y `services(status, sortOrder)`. Crear sólo los faltantes. `firestore.indexes.json` SHA-256 LF `e26b0314c310338aa58c313db1e8b28c99f5ffdb5f0dfc6cb12058e8cd411163`; sin overrides propuestos.
- El deploy **no incluye** documentos, cuentas, membresías, Hosting, Functions ni otros servicios. Los índices en construcción pueden consumir recursos. Con Firebase CLI 15.37.0, `--non-interactive` **sin** `--force` conserva índices y field overrides remotos que falten en el archivo local.

**Comando ejecutado con éxito para este manifiesto:**

```sh
npx --yes firebase-tools@15.37.0 deploy --config firebase.json --project tucs-app --only "firestore:rules,firestore:indexes" --non-interactive
```

Usar una identidad del operador con permisos de despliegue; `firebase:check` no configura la sesión IAM del CLI. No usar `--force`. Confirmar reglas activas e índices `READY` mediante inventario posterior. Si sólo se publica parte del plan, registrar el estado y detenerse en lugar de reintentar o revertir automáticamente.

**Comprobación del despliegue con el operador (2026-11-20):**
- Se verificaron de nuevo el destino, la release previa y los hashes aprobados. Copia privada inmediatamente anterior: `.firebase/backups/tucs-app-2026-11-20T10-14-30-400Z-6greRn/firestore-before.json`, SHA-256 `c10a9fbd95d1147ca0e5c2f3d2500d3410dbbb5e4633b0a7836ec621174695eb`.
- El CLI compiló y publicó `firestore.rules`. El inventario remoto confirmó el ruleset activo `projects/tucs-app/rulesets/deaa62f8-5051-48ae-b866-ead904373cdd` y su coincidencia con el archivo local.
- Los tres índices pasaron de `CREATING` a **`READY`**, verificado con `npm run firebase:plan -- --project tucs-app --inventory`: `projects(status, sortOrder)`, `projects(status, featured, sortOrder)` y `services(status, sortOrder)`. Se comprobaron cuatro índices compuestos en total; el preexistente conservó su ID y definición.
- Smoke público REST real (sin IAM ni sesión, proyección de `status`, `limit: 1`): en `projects` y `services` el filtro `published` obtuvo HTTP 200 sin resultados; `draft` y las listas sin filtro devolvieron HTTP 403 `PERMISSION_DENIED`. Se corrigió el lector del smoke para aceptar también el envoltorio de error en array devuelto por `runQuery`.
- Simulador remoto de Firebase Rules con la fuente de la release activa y la identidad del operador: **7/7 expectativas cumplidas**, incluidas denegación de borrado anónimo y de autoasignación de rol. No se ejecutó ninguna escritura de prueba real. No se crearon membresías ni se modificó Auth. Siguen pendientes la autorización del UID y el smoke de sesión privilegiada.

### 2. Primer administrador: autorización separada por UID

El titular debe identificar su **cuenta existente** en Firebase Console → Authentication → Users y aprobar su UID exacto. Este procedimiento sólo admite UIDs alfanuméricos con `_` o `-` (1–128 caracteres). No requiere compartir correo, contraseña, ID token ni cookie en el chat. Antes de escribir, confirmar reglas activas y que `users` y `_ops` no admiten escrituras desde clientes.

```sh
# Sin --apply: plan local, sin buscar al usuario ni leer la base.
npm run firebase:first-admin -- --project tucs-app --uid UID_APROBADO
# Sólo con autorización explícita de estas DOS creaciones para ese UID:
npm run firebase:first-admin -- --project tucs-app --uid UID_APROBADO --apply
```

`--apply` usa IAM para **leer** la cuenta por UID. Exige que esté habilitada, con proveedor `password` y correo verificado; si falta alguno, aborta sin cambiar Auth. Una transacción verifica que no exista el documento del UID, otra membresía con rol `admin` (aunque esté inactiva) ni el cerrojo. Crea exactamente:

- `users/UID_APROBADO`: `role: "admin"`, `active: true`, `createdAt` de servidor.
- `_ops/firstAdmin`: `uid: UID_APROBADO`, `createdAt` de servidor. Cerrojo persistente, no dato de prueba; evita altas concurrentes y reapertura accidental. No es legible ni escribible por el frontend.

Nunca hace `set`/merge sobre un usuario, ni cambia claims, correo o contraseña. Si ya hay membresía o cerrojo, se detiene sin sobrescribir ni reactivar nada. No eliminar el cerrojo para agregar administradores posteriores. El código privilegiado vive en `scripts/firebase-ops/`, fuera de las rutas HTTP.

**Prechequeo del primer administrador (2026-11-20): alta bloqueada.** Se confirmó la fuente aprobada en la release activa de `tucs-app/(default)`. Una consulta de sólo lectura encontró al menos una membresía con `role == "admin"` (sin filtrar por `active`); el documento `_ops/firstAdmin` no existía. Basta la membresía existente para impedir el bootstrap. No se leyó su identidad ni se comprobó si está activa.

El UID recibido fue `UID_AQUI`, un aparente marcador de plantilla. No se consultó ninguna cuenta de Auth, no se ejecutó `--apply` y no se creó ningún documento. El smoke de sesión real no se ejecutó: el acceso autenticado a `/admin`, el logout y la denegación posterior siguen sin verificar. Para determinar si el titular ya tiene acceso, el próximo paso es contrastar **su UID exacto** con su propia membresía en modo de sólo lectura.

**Resultado con el UID exacto (2026-11-20).** `getUser(uid)` confirmó una cuenta habilitada con proveedor `password` y `emailVerified: false`. En `(default)` no existe `users/{uid}` para esa cuenta. Una consulta agregada confirmó que existe al menos una membresía `admin` de otro UID; el cerrojo sigue ausente. La fuente activa coincide con `firestore.rules` y los tres índices están `READY`.

Verificar el correo es necesario, pero no vuelve a habilitar el bootstrap mientras exista otra membresía administrativa. El alta de un administrador adicional requiere autorización separada. No se modificó Firebase ni se inició sesión; el smoke de `/admin` y logout queda pendiente de un correo verificado y una membresía activa para el titular.

**Inventario del esquema anterior y propuesta (2026-11-20; sólo lectura).** La consulta por `role == "admin"` devolvió tres documentos en `users`, dos creados el 3 y uno el 10 de mayo de 2025 (fechas de Firestore, UTC). Los tres tienen direcciones de correo como ID y carecen del campo `active`; ninguno de esos ID literales corresponde a un UID en Auth. Son anteriores a esta implementación y no dan acceso al CMS actual. Los metadatos no identifican qué aplicación o persona los escribió.

La búsqueda en Auth por el correo solicitado resolvió el mismo UID que había indicado el titular. La cuenta ya existe; no tiene documento `users/{uid}`. `testIamPermissions` del proyecto informó permisos de lectura y creación de documentos para la identidad privilegiada consultada; no se hizo una escritura de prueba.

Propuesta pendiente de autorización: revalidar proyecto, reglas, correspondencia correo–UID, cuenta habilitada con proveedor `password` y control del buzón. Crear mediante Admin SDK sólo `users/{uid}` con `role: "admin"`, `active: true`, `createdAt: serverTimestamp()`, con precondición de inexistencia y sin sobrescritura. No hay rol especial «principal». No ejecutar el bootstrap, crear el cerrojo ni modificar registros heredados, Auth, reglas o IAM.

El bootstrap comprueba `emailVerified`; ni el guard de sesión ni las reglas lo usan para autorizar. El titular confirmó después que el buzón de pruebas es ficticio: la propuesta de alta real no se ejecuta. El perfil de desarrollo que sigue no depende de cambiar o verificar ese correo.

### Desarrollo del CMS con la cuenta existente

**Auth real, permisos locales.** `npm run dev:cms-local` inicia Next en `127.0.0.1:3000`. El login Email/Password usa la cuenta existente de `tucs-app`; el servidor valida el token y la cookie como de costumbre. En este perfil el adaptador Firestore de servidor apunta exclusivamente a `demo-tucs-local/(default)` en `127.0.0.1:8086` y el adaptador Firestore de navegador no entrega un cliente de producción. Los documentos y el rol locales no viajan en el token de Auth. Un `users/{uid}` activo en la base **real** otorgaría permisos directos por las reglas, incluso si el panel sólo se abriera en localhost: por eso no se crea.

1. Con Java 21+, iniciar `npm run firebase:local-store` en una terminal. Mantener el emulador y Next en loopback, sin túneles públicos. Este emulador es temporal, no un segundo proyecto remoto.
2. Vista previa sin conexión: `npm run firebase:local-admin -- --project demo-tucs-local --uid UID_APROBADO`. Únicamente tras autorización explícita, repetir con `--apply`. Admin SDK hace **un solo `create`**, con precondición de inexistencia: `users/{uid}` → `role: "admin"`, `active: true`, `createdAt: serverTimestamp()`. No escribe en Auth, los registros heredados ni `_ops/firstAdmin`. Si el emulador se detiene sin exportación, su estado se pierde.
3. En otra terminal, ejecutar `npm run dev:cms-local`. No definir los hosts de emulador en `.env.local`: Auth sigue siendo real. El lanzador fija el perfil sólo para ese proceso. La sesión local requiere host loopback; con el perfil activo se rechazan builds en ejecución de producción, Vercel, Auth emulado o un proyecto inesperado. Si el emulador falla, no hay fallback a la base real.
4. Cuando el titular autorice el login real, el smoke interactivo de la sección siguiente comprueba `/admin`, la cookie y el logout. Las consultas anónimas de ese smoke siguen siendo lecturas de `tucs-app`; no escriben contenido. El login puede actualizar el último acceso en Auth.

**Cambio posterior desde Configuración.** El helper privado `requestAdminEmailChange` queda preparado para la futura UI: exige sesión administrativa, nuevo login Email/Password para el mismo UID y `verifyBeforeUpdateEmail` de Firebase. El enlace lo recibe el **nuevo** buzón. La solicitud no prueba entrega ni verificación; después de abrirlo, iniciar sesión con la nueva dirección y comprobar correo verificado y mismo UID. La membresía sigue en la misma ruta. Ningún helper cliente cambia roles.

**Alta local ejecutada (2026-11-20).** Con la autorización del titular se ejecutó `npm run firebase:local-admin -- --project demo-tucs-local --uid UID_APROBADO --apply`. La lectura independiente en el emulador confirmó exactamente tres campos: `role: "admin"`, `active: true`, `createdAt: 2026-11-20T11:48:02.172Z`. En el proyecto real se hicieron exclusivamente lecturas: antes y después, `users/{uid}` y `_ops/firstAdmin` ausentes; mismos tres registros `admin` e idéntica huella de sus IDs/versiones. Esta comparación cubre las rutas relevantes, no es una auditoría de toda la base.

En Auth se confirmó que el UID coincide con la cuenta indicada, está habilitado y usa Email/Password. La configuración del proyecto confirma que el proveedor de correo está habilitado y exige contraseña. `testIamPermissions` confirmó `firebaseauth.users.get` y `firebaseauth.users.createSession`. Se comprobó el login accesible en loopback y el rechazo sin cookie. La verificación de contraseña, emisión de una cookie real y acceso autenticado quedan para el titular en `http://127.0.0.1:3000/admin/login`. El perfil requiere conexión a Auth incluso con datos locales; al cerrar sesión se elimina la cookie de ese navegador, no las demás sesiones de la cuenta. El cliente no obtiene acceso directo al Firestore real por la membresía del emulador.

Como herramienta opcional de operador para migrar **desde la cuenta de pruebas**, `npm run firebase:admin-email -- --project tucs-app --uid UID_APROBADO` da el plan offline. `--check` pide la dirección con entrada oculta y comprueba disponibilidad en Auth (no la reserva); `--request` vuelve a comprobarla y solicita el enlace sólo con autorización separada; `--confirm` comprueba UID, nuevo correo y verificación y muestra el plan de membresía real sin aplicarlo. El cambio de correo sería **real** aun desde localhost. Ninguno de estos pasos se requiere para desarrollar. El eventual alta en producción requiere autorización propia, control del buzón y una contraseña que no haya sido compartida como credencial de pruebas.

### 3. Smoke remoto autorizado, sin sembrar contenido

1. `npm run firebase:plan -- --project tucs-app --inventory --test-release`: exige coincidencia de la fuente activa con la local. Usa la cuenta de servicio configurada, no la sesión del CLI, y requiere `firebaserules.rulesets.test`. El motor remoto Firebase Rules `projects.test` evalúa lecturas anónimas publicadas, denegación de borradores, de borrados anónimos y de autoasignación de rol. **Es evaluación de reglas y no un intento de borrar/escribir en la base real.** Para este despliegue se verificaron los siete casos con la identidad del operador, sin cambiar IAM de la cuenta de servicio.
2. Iniciar la aplicación de confianza en `http://localhost:3000`. El titular ejecuta en **su propia terminal** `npm run firebase:smoke -- --project tucs-app --uid UID_APROBADO --run` e introduce correo y contraseña en los prompts ocultos. Sin `--run` sólo se muestra el plan. La entrada no se pasa en argumentos ni se guarda en el repo. Requiere que la web API key permita `signInWithPassword` desde este cliente; si las restricciones de origen o MFA lo impiden, no relajarlas: utilizar el flujo autorizado adecuado antes de dar el smoke por aprobado.
3. El smoke usa Auth Email/Password **real** (puede actualizar el último acceso de Auth), contrasta el UID, intercambia el token en `POST /api/admin/session`, comprueba cookie HttpOnly, sesión y `/admin` antes y después del login. Ejecuta consultas REST **anónimas**, sin credencial IAM ni cookie: `projects` y `services`, sólo `status`, máximo un resultado, filtro `published`; también exige `PERMISSION_DENIED` para borradores y listas sin filtro. Si no hay documentos aprobados, reporta lectura permitida vacía, no inventa casos. Finalmente cierra la sesión local y verifica `/admin` sin cookie. Cookies y tokens quedan en memoria; no se imprimen.
4. Registrar destino, estado de índices, ID de release, estados HTTP y resultados sanitizados; nunca copiar cuerpos con datos personales, JWT o credenciales. La sesión del smoke se transporta por el loopback de confianza, no es una prueba de TLS de Vercel.
