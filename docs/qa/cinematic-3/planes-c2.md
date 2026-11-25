# C2 · Servicios, planes y precios

## Flujo editorial

1. En `/admin/servicios`, editar y publicar la ficha: descripción, público, alcance, beneficios, exclusiones, preguntas y área opcional del brief. El catálogo fijo del brief no cambia.
2. En `/admin/planes`, elegir un servicio publicado y completar alcance, inclusiones/exclusiones, orden y visibilidad. El precio puede ser fijo, «desde» o «a cotizar». El editor recibe unidades de la moneda (por ejemplo `1250,50`), y el servidor almacena unidades menores enteras con su moneda ISO.
3. Guardar un borrador no actualiza el sitio. Publicar valida de nuevo el servicio vinculado en la transacción. Archivar un plan retira sólo ese plan; archivar un servicio oculta sus planes sin modificar sus documentos. Cuando se vuelve a publicar el servicio, reaparecen los planes todavía publicados.

## Recorrido público

- Home: hasta tres planes destacados con servicio publicado, ordenados por posición y slug. «Ver alcance» abre la ficha en la tarjeta exacta. «Preparar brief» indica el plan y su área válida sin cambiar los campos escritos en esa página.
- `/servicios`: si hay un plan muestra su precio, si hay varios dice cuántos hay y no combina monedas, y sin planes muestra el precio directo. Si la carga de precios falla, no presenta el precio directo como sustituto.
- `/servicios/[slug]`: muestra todos los planes publicados, aunque no estén destacados. Cada CTA vuelve a `/?plan=<slug>#brief`; el servidor resuelve sólo una ficha publicada y vinculada a un servicio también publicado. La referencia se muestra y se incluye en la descarga local. No se agrega al envío por email/API ni se modifica el endpoint.
- Se conservaron las capas, tiempos, triggers y relevos GSAP existentes sin agregar un pin nuevo. Sin resultados no se monta el ensamble. Sin JavaScript, el enlace de ficha inicializa la selección de servidor y el brief conserva su aviso habitual.

## Datos locales y seguridad

Se migraron únicamente **Presencia web**, **Tienda digital** y **Producto a medida** al catálogo vacío local, todos «A cotizar». Tras reiniciar el emulador, se pueden restaurar los servicios de C1 y luego ejecutar:

```sh
node --experimental-strip-types scripts/firebase-ops/plans-c2-local.mjs --project demo-tucs-local --apply
```

El script no sobrescribe un catálogo existente. La lectura de Planes en Firebase queda exclusivamente del lado servidor; la proyección y el borrador privado son documentos distintos. Reglas e índices no desplegados. El perfil normal conserva sólo las modalidades base sin importes y sin conexión a catálogos de Firebase; la home se renderiza a petición para validar el parámetro del brief.

## Archivos

- `src/lib/cms/{plans,public-plans,store,read,schema}.ts`, rutas de admin, editor `src/components/admin/plan-form.tsx`, `firestore.rules` e índices.
- `src/app/(public)/servicios/`, `src/components/website/{service-plans,services-list}.tsx`, escena de Planes de la home y selección del brief.
- `qa/firebase/plans-browser.spec.ts`, pruebas editoriales en `qa/firebase/editorial.test.mjs` y regresiones de `tests/`.

## Verificación y evidencia

- Lint, typecheck, build y E2E general en serie: **39/39**. Pruebas editoriales: **8/8**. Perfil local: **3/3**. Una corrida concurrente con otras suites no restauró la posición de la pila de Servicios al volver con Atrás; no se reprodujo en **6/6** repeticiones aisladas ni en la suite final en serie.
- `test:projects:e2e`: **3/3** recorridos con Auth/Firestore aislados (incluye Planes), más **1/1** con Firestore caído. Se comprobó el precio directo de respaldo, dos planes del mismo servicio en monedas distintas, visibilidad por destacado, edición privada, republicación y retirada. Los importes de QA no existen en el emulador de revisión. Next dev conserva avisos preexistentes sobre reinserción de `script` y candidatos LCP; no fallaron el build ni las pruebas.
- Chrome conectado al emulador: **11 tamaños más orientación**, sin desborde. Axe A/AA sin hallazgos en Planes y ficha de servicio, a 1440 px oscuro y 390 px claro. Foco de ambos CTA, enlace directo a la tarjeta y preselección desde la ficha sin JavaScript comprobados. La API de Contacto no se invocó desde ningún CTA.
- Se probaron títulos, importes e inclusiones largos a 320 px en la home y el detalle, sin modificar los datos del emulador.
- El ensamble y su reversa dieron las mismas profundidades en `reduce` y `no-preference`: `−400 → −50 → 0 → −50 → −400` px a 1440 px y `−95 → −13 → 0 → −13 → −95` px a 390 px. Se verificó que los archivos de coreografía y la API de Contacto son idénticos al checkpoint.
- Con gestos táctiles emulados a 390 × 844, el documento avanzó y volvió a la misma posición (`1658 → 2045 → 1658`), y la placa recorrió `−95 → 0 → −95` en ambas preferencias.
- [Grabación: ensamble, ficha y brief](planes-c2/planes_ensamble_ficha_brief.webm) · [Home de escritorio](planes-c2/planes_home_desktop.png) · [Ficha móvil](planes-c2/planes_ficha_mobile.png) · [Mediciones](planes-c2/verificacion-c2.json)
- [Editor con un plan publicado](planes-c2/planes_editor_publicado.png) · [Ficha con dos planes y monedas distintas](planes-c2/planes_por_servicio.png). Ambos muestran datos identificados como QA.
