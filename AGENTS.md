# TUCS Digital — instrucciones permanentes para agentes

## Prioridad y fuentes
1. Preservar el trabajo y el historial existentes. Nunca borrar, restaurar, resetear, limpiar ni sobrescribir cambios sin consentimiento explícito.
2. Leer este archivo y consultar el plan maestro y la documentación pertinente en `motion/proceso-revision-visual` antes de implementar. `main` conserva el código, las pruebas y los recursos usados en ejecución, no las referencias ni las evidencias de QA.
3. Usar las capturas de la rama de trabajo como referencias visuales, no como fondos ni como fuente de datos comerciales.
4. Si las instrucciones entran en conflicto, preguntar antes de tomar decisiones destructivas.

## Flujo de trabajo
- Trabajar en fases pequeñas, con una sola meta verificable por ejecución.
- Antes de editar: inspeccionar `git status --short`, `git branch --show-current`, `git diff --stat`, `git diff --cached --stat` y el árbol de archivos. Si hay eliminaciones masivas, DETENERSE y pedir confirmación; no asumir que son intencionales.
- Para cambios sobre un repositorio existente, solicitar autorización para crear una rama de trabajo y un respaldo/checkpoint; no crear commits automáticamente sin aprobación.
- Proponer plan y archivos afectados. Implementar solo la fase autorizada.
- Después de editar: ejecutar lint, typecheck, build y pruebas pertinentes, reportando resultados reales y errores pendientes.
- Nunca afirmar que una integración funciona sin credenciales ni pruebas.
- Registrar tareas, decisiones, comandos y bloqueos en la documentación de la rama de trabajo. No incorporar esas evidencias al árbol de producción.

## Stack y calidad
- Next.js App Router, React, TypeScript estricto, Tailwind CSS, CSS variables, GSAP/ScrollTrigger/SplitText, Lenis si es compatible; shadcn/ui para el CMS.
- Firestore y Firebase Auth para contenido y acceso administrativo; Cloudflare R2 para medios; validación con Zod.
- Server Components para contenido y SEO; Client Components solo para interacción y animaciones.
- Nunca exponer credenciales privadas ni importar Firebase Admin SDK en el cliente.
- Accesibilidad, rendimiento, responsive, teclado, prevención de layout shifts y contraste son requisitos.
- Evitar dependencias adicionales sin justificar necesidad.

## Producto
- Sitio público Dark/Light/System con preferencia persistente, identidad violeta y logo PNG original.
- Home: hero, estudio, servicios, precios orientativos editables, proyectos destacados, tecnologías, proceso, diferenciadores, FAQ, contacto rápido y footer.
- CMS: contenido y orden de secciones, proyectos, servicios, precios, SEO, biblioteca multimedia, consultas, ajustes y publicación de borradores.
- Nunca inventar clientes, precios, métricas, reseñas, teléfonos, correos o testimonios reales.
- Las animaciones GSAP deben ser reales y vinculadas al scroll cuando corresponda, no simples fades decorativos.
- Antes de ajustar animaciones de la home, consultar `docs/GSAP-PLAYBOOK.md` en `motion/proceso-revision-visual`. `prefers-reduced-motion` no elige ni modifica su coreografía; verificar `reduce` y `no-preference`.

## Definition of Done
- Funcionalidad implementada y verificada; sin errores de TypeScript, lint ni build.
- Comportamiento mobile y desktop comprobado; tema sin destellos; accesibilidad básica.
- Ningún archivo del usuario eliminado sin autorización.
- Resumen de archivos modificados, comandos ejecutados, pruebas y pendientes.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
