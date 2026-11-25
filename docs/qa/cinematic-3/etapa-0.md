# Etapa 0 — Protección, tipografía y responsive

Estado: aprobada por el propietario antes de iniciar Etapa 1. [Master Plan 3.0 y contrato de tokens](../../CINEMATIC-EXPERIENCE-3.md).

## Comparativas visuales

- [Desktop 1440 × 900](etapa_0_antes_despues_1440.png) y [notebook 1152 × 720](etapa_0_antes_despues_1152.png): Hero frontal y Planes.
- [Tablet táctil 768 × 1024](etapa_0_antes_despues_768.png) y [móvil táctil 390 × 844](etapa_0_antes_despues_390.png): Hero y Estudio. Son las escenas vigentes, no adelantos de las futuras versiones móviles.
- [Contacto a 320 × 700](etapa_0_antes_despues_320.png): selección «Sistemas a medida». Iconos separados de la línea de texto, nombres legibles y 0 px de desborde en la variante final. No se envió el formulario.
- [Chrome: Hero → footer → reversa](etapa_0_regresion_desktop_chrome.webm), 82,16 s a 1440 × 900 con rueda vía Playwright. Las poses de los once tramos animados y sus retornos coincidieron con el perfil `no-preference` de la [referencia anterior](../cinematic-2/README.md#política-de-movimiento-paridad-de-toda-la-home). No hay galería de Proyectos activa sin casos publicados.

Para las comparativas estáticas se usaron las mismas rutas, viewport, tema y posiciones de scroll. El antes usa únicamente los dos CSS originales verificados del respaldo en el navegador de QA; el después usa el CSS servido por el proyecto. Las capturas no modifican código ni el perfil habitual del usuario.

## Protección y alcance

- Rama `motion/proceso-revision-visual`, HEAD `0aee48e`. Puerto 3000 asociado a Next de `tucs-digital-web`. Respaldo local `Temp/opencode/tucs-ce30-etapa0-20261121-142550`: `history.bundle` validado con `git bundle verify`, parches del índice y del árbol y copia de **236 archivos**, verificada uno por uno con SHA-256; incluye fuentes/artefactos no versionados relevantes y configuración local `.env*`. Se excluyeron cachés, dependencias y resultados regenerables. El respaldo no se publica.
- Código de presentación: `src/app/(public)/home.css` formaliza roles `--ce-*` con valores y cortes aprobados; `src/app/(public)/contact-finale.css` ajusta sólo las opciones de Contacto hasta `22rem`. No hay cambios en marcado, validación, envío, CMS, Firebase ni administración.
- Regresión: `tests/public-site.spec.ts` lleva la prueba de layout a los once tamaños; `tests/home.spec.ts` prueba el check táctil dentro de la opción a 320 px, rotación, selección persistente y ausencia de pins.
- Documentación: `docs/CINEMATIC-EXPERIENCE-3.md` es la referencia principal de evolución visual; el playbook y plan maestro enlazan con ella. Se explicita la calidad cinematográfica propia de móvil.
- Comparación SHA-256: aprobadas e intactas las fuentes de `src/components/animations`, `src/components/website`, `motion.css`, API y administración. No hubo commits, pushes ni operaciones sobre el repo anterior.

## Validación

Nota de la revisión de Etapa 1: la primera fila del CSV identifica el viewport **configurado** de 320 × 700. El `innerWidth` inicial de Chrome táctil era 328 px debido al desborde de 8 px y se había usado por error como etiqueta. Las mediciones y la entrega visual de Etapa 0 no cambian.

- [Matriz de geometría antes/después](etapa_0_viewports.csv): once tamaños requeridos, más orientación horizontal táctil a 844 × 390 y 1024 × 768 táctil. Chrome sin errores de página; sin desborde horizontal al final.
- La instrumentación de ScrollTrigger fue externa, sólo en el navegador de QA. Mismo conjunto de triggers, duración GSAP y `scrub` en los 13 perfiles comparados. Todos los intervalos de pin preservados. A 1440 × 900: Escalera `468`, Servicios `1260`, Tecnologías `1665`, Proceso `2088`, Diferenciadores `999` px. A 390 px: `29` triggers, `0` pins. El único rango no fijado que varía es `tucs-footer-reveal` a 320 px: el formulario gana altura para evitar cortar sus títulos y el cierre se ajusta a esa geometría. La timeline no se modifica.
- Zoom real al 200 % en Chrome con perfil aislado: de `1424 × 825` efectivos y cinco pins a `712 × 412` y scroll compacto sin pins, sin desborde y con `#brief` y foco en la descripción operativos. La orientación y touch se validaron en emulación, no en un teléfono físico.
- `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run build`, `npm.cmd run test:e2e -- --workers=2`: **39/39**, sin reintentos. Incluye regresiones de `reduce` / `no-preference`, ancla y regreso con Atrás. `git diff --check` limpio.

**Siguiente etapa después de la aprobación visual: 04 — Portfolio Gateway**, en desktop y móvil, con estado vacío completo y estados poblados sólo mediante fixtures aisladas.
