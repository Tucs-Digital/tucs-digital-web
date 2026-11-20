# Arquitectura de TUCS Digital

## Objetivo
Aplicación Next.js App Router con sitio público SEO-friendly y CMS privado en la misma base de código. Contenido estructurado, no HTML arbitrario editable.

## Límites
- `src/app/(public)` contiene rutas públicas; `src/app/admin` contiene login y rutas protegidas.
- `src/components/website` presenta contenido; `src/components/admin` implementa herramientas editoriales; `src/components/animations` contiene comportamientos GSAP reutilizables.
- `src/lib/content` expone repositorios/adaptadores; `src/lib/firebase` diferencia claramente cliente y servidor; `src/lib/storage` contiene la integración R2 del lado servidor.
- Contenido publicado debe poder renderizarse en servidor. Animaciones solo se inicializan en cliente y se limpian al desmontar.
- Implementar adaptadores de datos de desarrollo si faltan credenciales, etiquetados como demo y no publicables.

## Modelo de contenido propuesto
`pages`, `pageSections`, `projects`, `services`, `pricing`, `faqs`, `testimonials`, `media`, `leads`, `siteSettings`, `users`, `contentRevisions`.
Campos comunes: id, slug si corresponde, status (draft/published), createdAt, updatedAt, publishedAt, sortOrder. Definir esquemas Zod antes del CRUD. Evitar asumir que todas las colecciones requieren los mismos campos.

## Publicación
Editor -> validación servidor -> guardar borrador -> vista previa autenticada -> publicar -> invalidación de caché -> sitio público. No exponer borradores en consultas públicas.

## Integraciones
Firebase Auth con permisos verificados en servidor y reglas Firestore; Firebase Admin SDK solo en servidor. R2 mediante URLs firmadas de corta duración y validación de tipo/tamaño. Formularios con protección anti-spam, rate limiting y tratamiento de datos personales.

## Entornos
`.env.example` solo nombres y comentarios; `.env.local` ignorado por Git. No inventar credenciales ni simular servicios conectados.
