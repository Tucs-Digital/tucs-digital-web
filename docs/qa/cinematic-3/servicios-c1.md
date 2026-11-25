# C1 · Servicios publicados desde el CMS

El alta, edición, publicación y retirada se prueban únicamente en Firestore Emulator. Se conservan la UI, el flujo y los efectos de Planes, Contacto y Project Index; no se inició C2.

## Contrato

- `/admin/servicios` reutiliza la transacción editorial de Proyectos: guardar escribe el borrador privado, publicar promueve la ficha validada y archivar la retira. El borrador no altera lo publicado. Se conserva el slug y la fecha de creación; el servidor comprueba el UID activo y las versiones de ambos documentos.
- `services/{slug}` sigue siendo el catálogo único y `services/{slug}/editorial/draft` queda denegado a cualquier SDK web. Lectura pública sólo para `published`; la escritura web directa queda cerrada en las reglas locales, la API de mismo origen mantiene cookie y autorización. No se publicaron reglas en Firebase real.
- En `dev:cms-local`, home, `/servicios` y `/servicios/[slug]` leen en servidor a petición sin recompilar. La home selecciona `featured !== false` (compatibilidad con fichas anteriores); el catálogo y las fichas admiten todos los publicados. Orden: `sortOrder`, luego slug. Los borradores y archivados devuelven 404 en sus fichas. Cuando falla el emulador se muestra un aviso sin sustituirlo por contenido viejo. Sin el perfil CMS, se conserva la presentación editorial anterior y no se lee Firebase real.
- El editor permite nombre, resumen, descripción ampliada, beneficios, icono del catálogo, orden, destacado y precio en unidades menores. Estos precios son de Servicios, no de Planes. El CTA de ficha va al brief sin preselección inventada; los CTA actuales de Planes conservan sus claves y la API de Contacto no cambia.
- Se conserva la geometría de las tarjetas y la lógica del scrub. En desktop, un único CTA de la pila sigue la tarjeta activa y enlaza a su ficha; hay otro que lleva al catálogo completo. Así no se tabula hacia botones ocultos. En móvil, con una ficha, o sin JS, cada tarjeta conserva su enlace en flujo. Con cero destacados no se monta un pin de Servicios.

## Datos locales

Se migraron sólo los cinco servicios editoriales vigentes, sin agregar precios, y sólo porque el catálogo del emulador estaba vacío. Para repetir tras un reinicio: `node --experimental-strip-types scripts/firebase-ops/services-c1-local.mjs --project demo-tucs-local --apply`. El script no modifica un catálogo ya existente ni publica fichas archivadas.

## Archivos clave

- Panel y transacción: `src/components/admin/catalog-form.tsx`, rutas del catálogo admin, `src/lib/cms/{store,schema,read,services}.ts` y `firestore.rules`.
- Lectura pública: `src/lib/cms/public-services.ts`, `src/app/(public)/servicios/` y el montaje de Home en `src/app/(public)/page.tsx`.
- Pila y CTA: `src/components/animations/scenes.ts`, `src/components/website/{services-list,home/sections}.tsx` y `src/app/(public)/services-editorial.css`.
- Pruebas: `qa/firebase/{services-browser.spec.ts,editorial.test.mjs}`, regresiones de Proyectos y `tests/motion.spec.ts`.

## Verificación

- Lint, typecheck y build: OK. `test:e2e -- --workers=2`: 39/39. `test:cms`: 6/6. `test:firebase-profile`: 3/3.
- `test:projects:e2e` cubre ambos catálogos (2/2); la comprobación separada sin Firestore pasó (1/1). El servicio de prueba y su importe sólo existieron en el emulador aislado de QA. No se ejecutó un envío de Contacto.
- El CTA de la pila coincide con el indicador y la tarjeta al avanzar y retroceder. En móvil sin JavaScript, las cinco fichas tienen enlaces nativos operativos.
- Chrome conectado al catálogo local: seis geometrías sin desborde; axe A/AA sin infracciones en Servicios a 1440 px oscuro y 390 px claro. Recorrido de pila: 1260 px a 1440 × 900 y 1152 px a 1280 × 800, según la fórmula existente. En touch no se monta pin. A 390 y 1440 px, reversa y poses/CTA iguales con ambas preferencias.

## Evidencia

- [Rueda Chrome: cinco servicios, reversa y relevo a Planes](servicios-c1/servicios_pila_wheel.webm) · [Mediciones](servicios-c1/motion-c1.json)
- [Home desktop](servicios-c1/servicios_home_1440.png) · [Home móvil](servicios-c1/servicios_home_390.png) · [Catálogo público](servicios-c1/servicios_catalogo_publico.png)
- [Edición del borrador privado](servicios-c1/servicios_borrador_privado.png) · [Ficha pública de prueba](servicios-c1/servicios_ficha_publicada.png)
