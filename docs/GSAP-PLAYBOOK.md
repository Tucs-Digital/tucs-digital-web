# Guía de animaciones GSAP

## Principio
GSAP es parte de la narrativa, no un conjunto de fades. Animaciones funcionales, fluidas, accesibles y coordinadas con el scroll.

## Política de movimiento de la home

Para nuevas escenas, seguir el [Master Plan Cinematic Experience 3.0](CINEMATIC-EXPERIENCE-3.md). Escritorio es la referencia de composición y secuencia también en móvil. Ajustar escala y encuadre; conservar el protagonista, la transición y el scroll táctil nativo y reversible. La ausencia de pin no justifica sustituir la escena por una lista o un fade.

- La experiencia cinematográfica se monta automáticamente desde `/`. Para todas las escenas, actuales y futuras, `reduce` y `no-preference` tienen la misma selección de variantes, poses, duraciones y recorrido. No consultar esta preferencia desde los módulos de escena, en `matchMedia`/`gsap.matchMedia` ni desde CSS; no introducir controles ni parámetros.
- `src/components/animations/home-motion-policy.ts` es la única fuente de condiciones del montaje: escritorio por ancho, altura, hover y puntero fino; layout estrecho por ancho. El montaje pasa esas capacidades a las escenas. Lenis usa la política central y el modo compacto conserva scroll nativo.
- Un pin necesita espacio útil y contenido suficiente, independientemente del puntero. En compacto, la Escalera se fija sólo si Estudio cabe debajo del header; en menos altura usa la misma secuencia en flujo. Foco, teclado, enlaces y lectura tienen prioridad; sin JavaScript el HTML sigue disponible. Un Archivo sin fichas no monta su galería: es una condición de contenido, no de movimiento.
- `home-motion.ts` coordina los `refresh` de toda la home. Las escenas no deben añadir listeners de resize ni llamar a `ScrollTrigger.refresh()` por separado. En compacto se mide el mismo `100svh` que usa el diseño, se agrupan cambios reales de geometría cuando se asienta el gesto y se restaura el avance de la escena activa. Si hay indicadores propios de una timeline, sincronizarlos también en `onRefresh`: GSAP puede restaurar la pose sin disparar `onUpdate`.
- En 05–07 en compacto, el rail en flujo fija la distancia y CSS `position: sticky` sostiene la sección. ScrollTrigger mide el rail y anima sólo el interior: no aplicar `pin`, `transform` ni un contenedor de scroll al escenario. Si no cabe, se conserva la coreografía en flujo dejando el contenido al alcance.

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
- No añadir condiciones de movimiento del sistema: reutilizar las capacidades que entrega el montaje central.
- No bloquear navegación, foco, botones ni scroll con overlays.
- No crear timelines dependientes de textos comerciales fijos: el CMS puede variar longitudes.
- Verificar iOS/Android, teclado y resize; evitar ScrollTrigger roto al cambiar de tema.
- Mantener presupuesto de rendimiento; usar 3D/WebGL solo cuando aporte.

## Pruebas mínimas
Abrir `/` en Chrome con `reduce` y `no-preference`; comparar movimiento visible, profundidad, pins y reversa con rueda lenta y rápida. Repetir en un layout compacto sin pins. Verificar resize, teclado, navegación entre rutas, tema, contenido largo/corto y limpieza al desmontar.
