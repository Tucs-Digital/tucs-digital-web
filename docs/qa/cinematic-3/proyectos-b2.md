# B2 · Project Index / 00

Etapa visual montada sobre el CMS de B1. Pendiente de aprobación visual independiente.

## Composición y datos

- El registro recoge el eje central de Planes y lo abre en una línea editorial. SplitText enmascara el titular por línea; cada portada abre con corte diagonal y avance de cámara. En escritorio alterna el lado del folio y sentido de revelado. En ancho estrecho asciende desde el borde inferior, con desplazamiento vertical nativo. La salida comprime los trazos hacia Tecnologías. Un montaje GSAP, timelines reversibles y sin pin nuevo. La capa interactiva no depende de máscaras ni del hover.
- Con cero destacados hay registro `00`, un mensaje y un enlace útil. Una ficha conserva la composición sin carrusel ficticio. Con varias fichas, cada portada tiene su recorrido según su geometría y el orden viene de Firestore. Una ficha anterior sin arte mantiene el texto y CTA. La caída del origen conserva su estado independiente. Sin JavaScript, portadas y acciones siguen en HTML.
- En administración, la portada se elige de un catálogo controlado de imágenes locales y requiere alt. No se abrió una subida de archivos remotos ni se activaron R2 o URLs arbitrarias de imagen. Las cuatro imágenes son ilustraciones originales conceptuales de demostración. El botón «Visitar sitio» requiere URL HTTPS y confirmación editorial manual; no se consulta automáticamente la URL y los demos no contienen enlaces externos.
- `/proyectos/[slug]` se resuelve sólo para publicaciones; borradores y archivados devuelven 404. Desde la ficha se puede ir al brief existente. La home y el archivo consumen la proyección de Firestore y no depende de recompilar para cambios de ficha. Ningún cambio a Planes, Tecnologías, la política de movimiento ni el envío de Contacto.
- En `demo-tucs-local`: tres demos destacados, cuatro en el archivo, con portadas distintas. Si se pierde el estado temporal, volver a cargar en el emulador con `node --experimental-strip-types scripts/firebase-ops/project-index-demos.mjs --project demo-tucs-local --apply`. El script sólo opera en loopback, no sobreescribe borradores ni fuerza la publicación de un demo archivado.

## Evidencia

- [Rueda desktop 1440 × 900](proyectos-b2/project_index_recorrido_desktop.webm) · [táctil a 390 × 844](proyectos-b2/project_index_recorrido_touch.webm). Las tomas recorren Planes → Proyectos → Tecnologías, ida lenta, reversa y segunda ida rápida. El recorrido táctil usa eventos CDP en Chrome, no un dispositivo físico.
- [Desktop oscuro](proyectos-b2/project_index_1440_dark.png) · [Móvil claro](proyectos-b2/project_index_390_light.png) · [Ficha real y CTA](proyectos-b2/project_index_ficha.png).
- [Poses medidas de GSAP](proyectos-b2/motion-b2.json): a 1440 y 390 px, profundidad inicial, corte intermedio, portada frontal y reversa iguales con ambas preferencias. Se verificaron los once encuadres del plan y 844 × 390 horizontal, en las tres fichas destacadas, sin desborde horizontal.
- Axe A/AA sin infracciones en la sección poblada a 1440 px oscuro y 390 px claro. En ambos perfiles, foco y Enter abren la ficha, y su CTA vuelve al brief. Sin JS, tres portadas sin máscaras y navegación nativa.
- Pasaron lint, typecheck, build, 39/39 E2E generales, 6/6 pruebas editoriales/reglas, 3/3 del perfil local y 2/2 E2E en navegador aislado (publicación y caída del emulador). No se hicieron cambios ni se abrió una sesión en Firebase real.

## Archivos clave

- Escena: `src/components/animations/project-index.ts`, `src/components/website/home/project-index.tsx`, `src/app/(public)/projects.css` y el montaje en `home-motion.ts`.
- Lectura, ficha y portada: `src/lib/cms/public-projects.ts`, `src/app/(public)/proyectos/[slug]/page.tsx`, `src/components/website/{project-list,project-art}.tsx`.
- Editor: `src/lib/cms/{schema,projects}.ts` y `src/components/admin/project-form.tsx`. Demos: `public/assets/projects/`, catálogo local y script de carga limitado al emulador.
