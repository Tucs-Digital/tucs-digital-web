# D1 · Hero 2.0

## Qué cambió

- Se conservan el titular, su jerarquía óptica, los CTA y sus destinos. SplitText anima palabras en profundidad bajo máscaras fijas de línea. La llegada de la notebook empieza con «impulsa» y el reflejo coincide con el cierre del acento.
- El WebP existente conserva su geometría intrínseca y su precarga: no es un objeto 360° ni se añade otra imagen. La entrada, el scrub, una flotación breve, el tilt de puntero/toque y el reflejo tienen nodos independientes. La iluminación del reflejo está recortada a la pantalla, sin filtros animados.
- En táctil, la notebook gana ancho y se centra. La presión local vuelve a neutro al soltar o iniciar scroll. No hay captura explícita de gesto, `preventDefault` ni un pin en el Hero. El scroll mueve el plano en profundidad y la línea inferior enlaza visualmente con la Escalera existente.
- El título y los enlaces se leen en HTML sin JS. Con teclado, el foco no espera el revelado; entrar directamente por un ancla posterior no reproduce la entrada en segundo plano. La flotación se detiene fuera de escena o con la pestaña oculta.

## Alcance

- Cambios: `src/components/website/hero.tsx`, `hero-cinema.css`, styles y montaje de Home, `src/components/animations/hero-cinema.ts`, `tests/hero-cinema.spec.ts` y regresiones de `tests/motion.spec.ts`.
- Se extrajo la función de Hero de `scenes.ts` sin modificar las funciones restantes. No se modificaron el diseño, la lógica, la geometría desktop ni los recorridos de Escalera y Vacío TUCS. CMS, catálogos y envío de Contacto quedan fuera de D1.
- Checkpoint local de 319 archivos con SHA-256, historial y parches en `Temp/opencode/tucs-hero-d1-20261124-150342`; no incluye `.env.local`.

## Verificación

- `npm run lint`, `npm run typecheck`, `npm run build`, `npm run test:e2e -- --workers=1`: **42/42** E2E. Los tres casos específicos de D1 pasaron dos veces en aislamiento. Las pruebas también cubren el relevo Escalera → Vacío TUCS → Servicios, las anclas y el regreso con Atrás.
- Chrome local: **11 tamaños más paisaje**, sin desborde, y reflow emulado a 640 CSS px con DPR 2. Axe WCAG A/AA sin hallazgos en el Hero a 1440 × 900 oscuro y 390 × 844 claro. Foco y navegación sin JavaScript comprobados.
- La prueba compara poses y reversa de scroll en `reduce` y `no-preference`; la interacción táctil emulada pasa de presión a scroll nativo y vuelve a neutro. La prueba de escritorio comprueba que el tilt vuelve sin tocar el plano del scroll.
- En el registro de desarrollo, la geometría inicial se mantuvo sin saltos apreciables (desplazamiento observado inferior a `0.001`). Chrome atribuyó un cambio al activar el pin posterior, a `.stair-curtain` de Estudio; se conserva como dato del relevo, no se oculta de las mediciones. La evidencia táctil corresponde a emulación Chrome, no a dispositivo físico.
- [Comparativa con C2](hero-d1/hero-perf-comparativa.json): dos copias locales sin credenciales, misma secuencia de scroll tras la entrada. Paint total: `2.97 → 2.74 ms` en desktop y `3.64 → 3.44 ms` en móvil; recálculo de estilos `1.80 → 1.96 ms` y `2.91 → 3.34 ms`. No hubo tareas de más de 50 ms en ese recorrido. El pin de Escalera emitió los mismos eventos de desplazamiento antes y después. Es una muestra local, no un benchmark de producción.

## Evidencia

- [Escritorio: entrada, puntero, reversa y relevo](hero-d1/hero_desktop_relevo.webm)
- [Móvil: entrada, gesto táctil y reversa](hero-d1/hero_touch_reversa.webm)
- [Hero oscuro](hero-d1/hero_escritorio_oscuro.png) · [Hero claro en móvil](hero-d1/hero_movil_claro.png) · [Geometrías y mediciones](hero-d1/hero-verificacion.json)
