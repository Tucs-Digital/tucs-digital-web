# Guía de animaciones GSAP

## Principio
GSAP es parte de la narrativa, no un conjunto de fades. Animaciones funcionales, fluidas, accesibles y coordinadas con el scroll.

## Escenas previstas
1. Hero: SplitText/stagger por palabras o caracteres, blur y profundidad, con timeline de entrada.
2. Transición escalera: paneles escalonados con scrub y pin, sin saltos de layout.
3. Servicios: tarjetas apiladas que avanzan y se transforman con el scroll.
4. Precios: reveal progresivo moderado y enfoque en legibilidad.
5. Portfolio: desplazamiento horizontal controlado por scroll en desktop, alternativa vertical natural en mobile.
6. Proceso: línea/progreso SVG dibujado por scroll.
7. Contacto: cierre cinematográfico y CTA siempre usable.

## Reglas de implementación
- Registrar plugins GSAP una sola vez en contexto cliente.
- Usar `useGSAP`/`gsap.context`, refs acotadas y cleanup al desmontar.
- Usar transform y opacity preferentemente; evitar animar layout costoso.
- Calcular correctamente start/end y refresh tras cambios de contenido/imágenes.
- Si se integra Lenis, sincronizar su raf y ScrollTrigger, y limpiar listeners.
- Respetar `prefers-reduced-motion`: sin pinning obligatorio ni contenido oculto.
- No bloquear navegación, foco, botones ni scroll con overlays.
- No crear timelines dependientes de textos comerciales fijos: el CMS puede variar longitudes.
- Verificar iOS/Android, teclado y resize; evitar ScrollTrigger roto al cambiar de tema.
- Mantener presupuesto de rendimiento; usar 3D/WebGL solo cuando aporte.

## Pruebas mínimas
Scroll arriba/abajo repetido, resize, navegación entre rutas, cambio de tema, contenido largo/corto, reduced motion y ausencia de fugas de listeners.
