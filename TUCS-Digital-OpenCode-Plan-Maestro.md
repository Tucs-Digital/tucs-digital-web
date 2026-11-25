# TUCS Digital — Plan maestro de implementación para OpenCode

**Objetivo:** construir una aplicación Next.js lista para producción, con sitio público premium Dark/Light, animaciones GSAP de scrollytelling y panel CMS propio para administrar contenidos, servicios, precios, proyectos y consultas. **No generar solamente un mockup ni una landing estática.**

**Referencia vigente para evolución visual y motion de la home:** [Cinematic Experience 3.0](docs/CINEMATIC-EXPERIENCE-3.md). Su orden por aprobaciones prevalece para las nuevas escenas.

## 0. Insumos existentes y límites

1. Descomprimir `TUCS-Digital-Assets-Pack.zip`. Leer `tucs-digital-assets/README.md` antes de usar los recursos. Contiene 27 archivos: logos PNG originales, fondos SVG dark/light, formas, decoraciones, iconos, variables CSS y un ejemplo de GSAP.
2. Mockups de referencia: `a_cinematic_ultra_premium_dark_website_mockup_for.png`, `a_detailed_high_fidelity_ui_design_mockup_composit.png` (home oscura completa), `a_clean_modern_ui_website_mockup_in_light_mode_w.png` (home clara), `a_high_detail_mockup_of_a_web_admin_dashboard_for.png` (admin).
3. Los mockups **no son archivos de interfaz ni especificaciones de contenido real**. Los precios, cifras, reseñas, datos de contacto y métricas que muestran son ilustrativos. Nunca publicarlos como reales sin validación del propietario.
4. El pack **no contiene** renders 3D transparentes reales, modelos de laptop ni un SVG vectorial exacto del logotipo. No fingir que existen; usar CSS/HTML/SVG del pack como fallback hasta contar con los recursos definitivos. Usar PNG original del logo.
5. No utilizar capturas de los mockups como fondos de la web; reconstruir los layouts mediante componentes semánticos.

## 1. Instrucción central para OpenCode

Actuá como arquitecto de software y desarrollador senior fullstack. Implementá el proyecto de forma incremental, con commits o checkpoints al final de cada fase. Primero inspeccioná el repositorio y sus archivos existentes, nunca sobreescribas trabajo del usuario. Documentá decisiones y comandos. Si faltan credenciales, usá variables de entorno y adaptadores mock que permitan desarrollo local; **nunca inventes secretos ni afirmes que Firebase/R2/email funcionan sin configuración**. No avances a una fase si falla el build o las pruebas esenciales de la anterior. Priorizá accesibilidad, SEO, rendimiento, seguridad y fidelidad visual.

## 2. Stack

- Next.js App Router, React, TypeScript estricto, ESLint.
- Tailwind CSS con design tokens CSS; shadcn/ui + Radix para admin, Lucide para iconos.
- GSAP con ScrollTrigger y SplitText, registro y limpieza correctos mediante `gsap.context`/`useGSAP`; Lenis opcional con integración comprobada de ScrollTrigger.
- `next-themes` o implementación equivalente sin destello de tema: dark, light y system, persistencia en cliente.
- Firebase Auth (solo administradores), Firestore (contenido/consultas) y Firebase Admin SDK exclusivamente en entorno servidor seguro.
- Cloudflare R2 vía SDK S3-compatible con presigned URLs de corta duración y validación en servidor.
- React Hook Form + Zod; proveedor de correo configurable mediante interfaz/adapter.
- Vitest + React Testing Library para unidades; Playwright para E2E; Lighthouse/axe para auditorías.
- Vercel para despliegue; usar versiones estables compatibles comprobadas durante instalación, sin fijar números de versión arbitrarios.

## 3. Estructura sugerida

```text
src/
  app/
    (public)/
      page.tsx
      servicios/page.tsx
      servicios/[slug]/page.tsx
      proyectos/page.tsx
      proyectos/[slug]/page.tsx
      nosotros/page.tsx
      contacto/page.tsx
    admin/
      login/page.tsx
      (protected)/
        layout.tsx
        dashboard/page.tsx
        paginas/page.tsx
        home/page.tsx
        proyectos/page.tsx
        proyectos/nuevo/page.tsx
        proyectos/[id]/page.tsx
        servicios/page.tsx
        precios/page.tsx
        testimonios/page.tsx
        preguntas/page.tsx
        consultas/page.tsx
        multimedia/page.tsx
        apariencia/page.tsx
        seo/page.tsx
        configuracion/page.tsx
    api/
      contact/route.ts
      admin/media/sign-upload/route.ts
      admin/publish/route.ts
    sitemap.ts
    robots.ts
    layout.tsx
  components/
    site/{navbar,footer,hero,services,pricing,portfolio,process,faq,contact}/
    motion/{split-reveal,stair-transition,sticky-stack,horizontal-gallery,scroll-progress}/
    admin/{sidebar,topbar,editor,media-picker,sortable-sections}/
    ui/
  lib/{firebase,firestore,r2,auth,seo,validation,content}/
  types/
  config/
  styles/
public/assets/{logos,backgrounds,shapes,decorations,icons}/
```

Usar Server Components para lectura pública y metadatos; Client Components solo para interactividad, temas y animaciones. Evitar importar Firebase Admin en bundles de cliente.

## 4. Sistema de diseño

- Fuente sans moderna y legible (por ejemplo Geist o Inter); títulos grandes, jerarquía marcada, espacio negativo amplio.
- Dark por defecto visual: `#08070e` de fondo, `#151020` superficies, `#f7f4ff` texto, `#7734f6` primario, `#ad80ff` acento. Light: `#faf8ff` fondo, blanco superficies, `#19112c` texto, `#7127df` primario. Tomar `styles/theme.css` como fuente inicial y refinar contraste AA.
- Navbar sticky con logo real, links Inicio/Servicios/Proyectos/Nosotros/Contacto, CTA presupuesto, selector tema (sol/luna o menú con system), menú mobile accesible.
- Responsive: 360–430px mobile, tablet y desktop >=1280px; sin overflow horizontal involuntario.
- Motion: no animar propiedades de layout de forma continua; preferir transform/opacity y adaptar la coreografía a geometría y puntero reales, no a `prefers-reduced-motion`.
- El admin será prioritariamente light con opción dark, más sobrio que la web pública.

## 5. Secciones de home y comportamiento EXACTO

1. **Intro / Hero**: símbolo TUCS real grande, composición visual con órbita y fondos SVG; texto gigante «Desarrollo web que impulsa negocios.» con reveal por palabra/letra y stagger. CTA «Solicitar presupuesto», secundario «Ver proyectos». Animación scroll-scrub: el logo cambia de escala y posición, el titular se desplaza con profundidad, sin comprometer legibilidad. El laptop 3D es **opcional** y debe tener fallback elegante de CSS/HTML hasta que exista un render auténtico.
2. **Confianza / presentación**: marcas de clientes solo si están autorizadas; nunca inventar logos, testimonios ni métricas. Text reveal y ligero parallax.
3. **Transición escalera (signature)**: entre Hero y Estudio, cinco paneles verticales forman escalones, cubren la escena y revelan Vacío TUCS. Compartir composición y timeline ScrollTrigger en escritorio y móvil. Fijar la escena sólo si cabe debajo del header; en pantallas bajas, reproducir la misma secuencia en flujo. El scroll táctil es nativo.
4. **Servicios**: Desarrollo Web, Ecommerce, Sistemas a medida, Automatización y Consultoría (categorías configurables). Cards en secuencia con tilt sutil, profundidad, reveal, iconos SVG. Cada tarjeta muestra contenido desde Firestore y CTA.
5. **Tarjetas apiladas**: composición sticky de pantallas/casos; al scrollear, cada tarjeta avanza, se escala y deja paso a otra. Los datos e imágenes vienen de proyectos destacados en CMS; fallback si no hay proyectos.
6. **Portfolio**: galería horizontal controlada por scroll vertical en desktop, con cards grandes y animaciones scrub; en mobile carrusel swipe accesible sin secuestrar scroll. Solo proyectos publicados, destacados y ordenados desde CMS. Links a `/proyectos/[slug]`.
7. **Precios / planes**: cards configurables (precio fijo, «desde», «a cotizar»), moneda editable, beneficios, etiqueta destacado, CTA que precarga el servicio en formulario. No mostrar importes falsos por defecto.
8. **Tecnologías**: lista administrable de tecnologías con iconos y scroll/reveal; logos de marcas solo si corresponde.
9. **Proceso**: 4 pasos (Estrategia, Diseño, Desarrollo, Lanzamiento), línea que se dibuja progresivamente al scrollear, íconos que aparecen con stagger.
10. **Beneficios / por qué elegirnos**: tarjetas con revelado progresivo; métricas opcionales solamente con datos reales.
11. **Testimonios**: slider administrable, oculto si no existen testimonios autorizados.
12. **FAQ**: acordeón accesible administrable, schema FAQ solo cuando sea pertinente y válido.
13. **Contacto**: formulario Nombre, Email, Servicio, Presupuesto estimado, Mensaje, consentimiento; botón WhatsApp con número configurable; validación, protección anti-spam, estados de carga/éxito/error, almacenamiento de lead y aviso de correo opcional.
14. **Footer**: logo, navegación, contacto, redes, privacidad y términos. Datos reales desde configuración.

Las secciones se deben poder activar/desactivar, ordenar y editar desde el CMS. El contenido no debe estar acoplado a GSAP. La home monta su coreografía automáticamente en ambos valores de `prefers-reduced-motion`; las variantes compactas y los pins dependen de la geometría y del puntero. Ver [política de movimiento](docs/GSAP-PLAYBOOK.md#política-de-movimiento-de-la-home).

## 6. Páginas públicas adicionales

- `/servicios` y `/servicios/[slug]`: descripción, beneficios, alcance, precios orientativos, FAQ y CTA.
- `/proyectos` y `/proyectos/[slug]`: portada, galería, categoría, tecnologías, desafío, solución, resultados verificables, link al sitio, CTA. SEO por proyecto.
- `/nosotros`: identidad, enfoque y proceso sin datos inventados.
- `/contacto`: formulario completo y medios de contacto.
- Páginas legales editables o archivos administrados: privacidad y términos.
- 404 y estados vacíos profesionales.

## 7. Modelo de datos Firestore (propuesta)

`siteSettings/global`: nombre, logo paths, navegación, redes, whatsappE164, correo, tema default, información legal, configuraciones de contacto.

`pages/{pageId}`: slug, title, seoTitle, seoDescription, ogImage, status, updatedAt, publishedAt.

`pageSections/{sectionId}`: pageId, type enum, position, enabled, draftContent, publishedContent, animationPreset enum, updatedAt. Validar estructura por tipo; solo presets de animación aprobados, nunca ejecutar JS desde Firestore.

`projects/{id}`: slug único, title, summary, description, category, technologies[], coverMediaId, galleryMediaIds[], clientName, projectUrl, featured, sortOrder, status draft/published/archived, seo, timestamps.

`services/{id}`: slug, name, summary, longDescription, icon, features[], alcance, público, exclusiones, FAQ, área opcional del brief, precio directo de respaldo (fixed/from/quote), featured, sortOrder, status, seo, timestamps.

`plans/{id}`: slug, serviceSlug, title, summary, inclusions[], exclusions[], priceMode fixed/from/quote, amountMinor (entero), currency, featured, sortOrder, status, timestamps. Cada servicio puede tener varios planes. El precio se edita en el plan y se reutiliza en la home y en Servicios; el precio directo sólo se muestra si no hay planes publicados.

`testimonials/{id}`: quote, authorName, role, organization, consentConfirmed, published, sortOrder.

`faqs/{id}`: question, answer, sortOrder, published.

`media/{id}`: key R2, publicUrl o delivery URL, mimeType, size, width, height, alt, uploadedBy, createdAt; no almacenar blobs en Firestore.

`leads/{id}`: name, email, phone opcional, serviceId opcional, budgetRange, message, source, status new/contacted/quoted/closed/spam, createdAt, consentAt. Datos personales accesibles solo por admins autorizados.

`users/{uid}`: role admin/editor, active, createdAt. El rol se valida con custom claims o autorización servidor, no solo con datos modificables por cliente.

`auditLogs/{id}`: actor, action, resource, resourceId, timestamp, before/after resumidos sin secretos.

**Publicación:** preferir separación de contenido borrador/publicado, publicación atómica por documento cuando sea posible y revalidación segura de rutas. Evitar exponer borradores por consultas públicas. No usar datos de ejemplo como contenido publicado.

## 8. Panel CMS

- Login seguro, sesión validada en servidor, protección de rutas, logout y roles.
- Dashboard con KPIs **reales**: total proyectos publicados, servicios activos, consultas, pendientes, conversiones calculadas correctamente si existen datos; gráficos con estados vacíos.
- Proyectos: CRUD, slug automático editable con unicidad, portada/galería R2, estado borrador/publicado, orden, destacado, SEO, vista previa.
- Servicios y precios: CRUD, modalidades de precio, moneda, beneficios, orden y estado.
- Editor de Home: lista de secciones con drag & drop, habilitar/ocultar, editar texto y CTA, selector de presets de animación y previsualización de borrador con acceso protegido.
- Biblioteca multimedia: subir, visualizar, copiar URL, metadatos alt, borrar solo si no está referenciada o previa confirmación.
- Leads: listado filtrable, detalle, estado, notas internas, exportación CSV con acceso protegido.
- Testimonios, FAQ, tecnologías, SEO, navegación, footer, configuración de WhatsApp, correo, redes.
- Confirmaciones antes de borrado, toasts de error/éxito, validación Zod, paginación y estados vacíos.

## 9. Seguridad y calidad

- Nunca credenciales en repo; `.env.example` con placeholders y README de configuración Firebase, R2, correo y dominio.
- Firebase Admin y credenciales R2 solo servidor. Reglas Firestore deny-by-default; lectura pública solo de contenido publicado; escritura restringida; no confiar en un simple middleware de cliente.
- API de leads: validación Zod servidor, honeypot y rate limit efectivo, límites de tamaño, sanitización, registro de errores sin filtrar PII. Protección contra CSRF según estrategia de autenticación.
- R2: firma presigned URL restringida por tamaño, MIME y prefijo, verificación posterior y política CORS mínima; no permitir subir SVG arbitrarios sin sanitización.
- Accesibilidad: foco visible, contraste AA, labels, errores de formularios, navegación por teclado y skip link.
- SEO: SSR/ISR según estrategia, metadata, OpenGraph, canonical, sitemap, robots, JSON-LD pertinente, optimización de imágenes.
- Rendimiento: imágenes AVIF/WebP cuando sea posible, lazy-load, next/image para fuentes compatibles, control de CLS, GSAP cleanup, sin efectos 3D pesados en mobile.
- Tests: unitarios de validaciones y contenido, integración de CRUD/adapters, E2E login/admin/crear/publicar/mostrar proyecto, tema, contacto, responsive, navegación, accesibilidad.

## 10. Plan de ejecución para OpenCode — no hacer todo de una vez

**Fase 0 — Auditoría:** inspeccionar archivos y assets, documentar recursos faltantes, configurar `.env.example`, elaborar checklist y arquitectura; no crear código destructivo.

**Fase 1 — Bootstrap:** Next.js, TypeScript, Tailwind, lint, rutas, providers, tema, tipografía, layout y navbar/footer responsive. Entrega: `npm run build` y `npm run lint` pasan.

**Fase 2 — Home estática fiel:** reconstruir Dark y Light con los SVG/PNG reales; secciones completas con contenido placeholder claramente marcado; desktop/mobile. No usar capturas como UI. Entrega: screenshots Playwright y revisión visual.

**Fase 3 — Motion GSAP:** implementar intro, split reveal, transición escalera, sticky stack, horizontal gallery y timeline; variante móvil animada y paridad entre preferencias del sistema. Entrega: sin overflow, sin pins rotos, sin warnings de hidratación.

**Fase 4 — Infraestructura datos:** inicializar Firebase cliente/servidor, esquemas, repositorios tipados, reglas, índices, seed local seguro, preview con mocks si faltan credenciales. Entrega: pruebas de permisos y CRUD.

**Fase 5 — CMS:** login/roles, dashboard, proyectos, servicios/precios, editor Home, biblioteca R2, FAQ, testimonios, SEO, configuración y leads. Entrega: crear, editar, publicar y ver contenido real en frontend.

**Fase 6 — Contacto y páginas interiores:** rutas dinámicas, formulario, almacenamiento de lead, WhatsApp configurable, notificaciones opcionales y páginas legales. Entrega: E2E de consulta y de páginas.

**Fase 7 — QA y producción:** Lighthouse, accesibilidad, SEO, auditoría seguridad, documentación, despliegue Vercel, configuración de dominios, checklist de producción, rollback y monitoreo. Entrega: build, tests y despliegue validado.

En cada fase: (a) listar archivos creados/modificados, (b) comandos ejecutados y resultados, (c) decisiones y tradeoffs, (d) pendientes, (e) siguiente fase. Pedir confirmación antes de acciones destructivas o cambios de infraestructura con costo.

## 11. Criterios de aceptación del proyecto

1. El visitante cambia Dark/Light desde navbar y el tema persiste sin flash al recargar.
2. Desktop y mobile reproducen el lenguaje visual de los mockups sin utilizar las imágenes completas como fondos.
3. La transición escalera, letras con stagger, tarjetas apiladas, timeline y portfolio horizontal funcionan de verdad con GSAP, con degradación accesible.
4. Admin autenticado crea proyecto con portada, lo guarda como borrador, lo previsualiza, lo publica y aparece en la home y en su URL individual sin cambiar código.
5. Admin edita servicio, precio, textos y orden de secciones; el sitio público refleja cambios publicados.
6. Un visitante envía consulta válida, se almacena como lead y el admin puede verla; errores se manejan correctamente.
7. Ninguna consulta, borrador o credencial queda públicamente accesible.
8. SEO y sitemap funcionan; imágenes tienen alt; no hay errores críticos de accesibilidad ni overflow horizontal.
9. `build`, `lint`, `typecheck` y tests automatizados pasan; README explica instalación, configuración, desarrollo y deploy.

## 12. Prompt inicial para pegar en OpenCode

> Quiero que construyas la aplicación TUCS Digital siguiendo íntegramente el archivo `TUCS-Digital-OpenCode-Plan-Maestro.md`. Primero inspeccioná el repositorio y el ZIP de assets, leé sus README y los mockups disponibles. NO implementes todo de una vez: ejecutá solo Fase 0 (auditoría) y Fase 1 (bootstrap) y entregá reporte de archivos, decisiones, pruebas y pendientes. Usá Next.js App Router + TypeScript + Tailwind; el sitio público debe ser Dark/Light cinematográfico con GSAP, y el panel un CMS real con Firebase y R2 en fases posteriores. Nunca inventes precios, testimonios, estadísticas, credenciales o assets 3D; usá placeholders claramente identificados. No uses capturas de mockups como interfaz. Confirmá antes de borrar archivos o desplegar servicios pagos. Al terminar, indicá el prompt exacto para continuar con Fase 2.

## 13. Variables de entorno esperadas (nombres de referencia)

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=
R2_PUBLIC_BASE_URL=
CONTACT_NOTIFICATION_EMAIL=
EMAIL_PROVIDER_API_KEY=
```

**Nunca** poner secretos en variables `NEXT_PUBLIC_`. Definir configuración final según proveedor de email y mecanismo de sesión elegidos.

---

**Orden recomendado:** primero apariencia y experiencia, después datos/CMS, finalmente integraciones y hardening. El diseño debe seguir siendo usable cuando GSAP no cargue. El CMS debe permitir cambios sin redeploy manual, mediante lectura de datos y revalidación segura.
