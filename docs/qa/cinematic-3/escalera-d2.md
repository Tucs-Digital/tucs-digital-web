# D2 · La Escalera móvil

> Registro histórico de la primera revisión. El recuadro fue rechazado y reemplazado por [la Escalera compartida con escritorio](escalera-paridad.md).

La franja de 16 px que antes alojaba la cortina compacta se reemplaza por una ventana en el flujo **entre Hero y Estudio**. Cinco paños suben a distinta profundidad, se encuentran para formar una sola imagen y se retiran en reversa de orden. La línea inferior se abre con los paños y deja a la vista el encuadre de Estudio. Retroceder por el mismo tramo reproduce las mismas poses al revés.

## Contrato

- Un solo montaje de ScrollTrigger. La ventana compacta no tiene pin, captura de gestos ni scroll interno. La máscara recorta únicamente la escenografía, no el texto, enlaces ni la escultura. La altura se reserva también en el HTML inicial, con una exposición estática cuando no hay JS.
- La consulta CSS para reservar u ocultar la ventana coincide con `home-motion-policy.ts` (geometría y tipo de puntero), sin consultar preferencias de movimiento. El módulo `studio-shutter.ts` recibe esa decisión del montaje existente.
- El pin, cubierta y rango de escritorio siguen en `scenes.ts`, sin cambios. `hero-cinema.ts`, `studio-architecture.ts`, la política central y las hojas de las escenas protegidas se verificaron contra el checkpoint. El movimiento residual de la escultura en compacto mantiene su tramo previo respecto de `#estudio`; se separó de los paños para no alterar el relevo.
- Archivos: montaje `src/components/animations/home-motion.ts`, `studio-shutter.ts`, componente `src/components/website/home/studio-shutter.tsx` y `src/app/(public)/studio-shutter.css`. Pruebas: `tests/studio-shutter.spec.ts`.
- Checkpoint: `Temp/opencode/tucs-escalera-d2-20261124-153653`, 339 archivos con SHA-256, historial y parches; sin `.env.local`. Sin Firebase real, despliegue ni cambios al formulario.

## Verificación

- Lint, typecheck, build y **48/48 E2E**; **6/6** repeticiones aisladas de los tres casos nuevos.
- Chrome: 11 tamaños más paisaje sin desborde. Reflow y cambios compacta ↔ escritorio sin duplicar el pin. Ancla a Estudio y lectura sin JS. Axe A/AA sin hallazgos en la home móvil durante la exposición, en ambos temas.
- A 390 × 844, la ventana mide unos 262 px. En la grabación táctil emulada, el scroll pasó por `0 → 295 → 512 → 667 → 295` px y regresó al inicio; las poses a igual scroll coincidieron en ida, reversa y ambas preferencias. No se probó en un teléfono físico.
- [Comparativa Chrome con el checkpoint](escalera-d2/escalera-perf-comparativa.json): mismo pin desktop de 468 px, paños de 827 px y posición de Estudio. En móvil, Paint total `7.04 → 7.17 ms`, Layout `1.47 → 1.90 ms` y recálculo de estilos `4.69 → 5.95 ms`. Sin saltos detectados en el recorrido móvil ni tareas por encima de 50 ms en la muestra aislada. Los eventos de desplazamiento del pin desktop son iguales en ambas versiones.

## Evidencia

- [Móvil: toque, exposición, apertura y reversa](escalera-d2/escalera_toque_reversa.webm) · [Escritorio: pin original](escalera-d2/escalera_desktop_intacta.webm)
- [Exposición en oscuro](escalera-d2/escalera_exposicion_oscuro.png) · [Exposición en claro](escalera-d2/escalera_exposicion_claro.png) · [Poses y tamaños](escalera-d2/escalera-verificacion.json)
