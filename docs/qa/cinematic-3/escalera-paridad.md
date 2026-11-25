# D2 · La misma Escalera en móvil y escritorio

La cubierta «Diseño × Desarrollo» y los cinco paños numerados son los mismos en ambos tamaños. Entre Hero y Vacío TUCS, los paños suben por turnos, forman un solo panorama violeta y salen por arriba; al retroceder repiten la secuencia en reversa. Desaparece el [recuadro de la primera revisión](escalera-d2.md). El resto de las escenas no entra en esta entrega.

## Implementación

- Una cubierta, un panorama y un timeline GSAP, en el mismo lugar del HTML. `motion.css` ajusta la escala del rótulo y la altura de la escena al espacio disponible. La escultura, Hero, CTA y las demás escenas conservan su código; Vacío TUCS se sincroniza con el final de la cortina por el contrato existente.
- Con altura suficiente, la escena permanece debajo del header mientras avanza el scroll. En móvil se sostiene mediante `transform`, sin cambiar su contexto de posicionamiento ni instalar Lenis o interceptar gestos. En pantallas bajas o si el contenido no cabe, los mismos paños y cubierta se animan en flujo; se vuelve a medir al cambiar el encuadre. Escritorio conserva su pin, inicio y rango originales.
- Sin JS, se lee Estudio directamente; la escenografía no agrega controles ni foco. Con JS, el ancla a Estudio abre su cubierta. Atrás recupera la pose al volver desde una navegación iniciada dentro del tramo.
- Checkpoint de **350 archivos** verificados: `Temp/opencode/tucs-escalera-paridad-20261124-155224`, con historial y parches, sin `.env.local`. No se tocó Firebase real ni el envío del brief.

## Verificación en navegador

- `npm run lint`, `npm run typecheck`, `npm run build` y `npm run test:e2e -- --workers=1`: **48/48**. Las tres pruebas propias de la Escalera pasaron dos veces cada una (**6/6**).
- Chrome: 11 tamaños más paisaje, tablet táctil a 1024 px, temas claro/oscuro, retorno con Atrás y paridad `reduce` / `no-preference`. Medición al pasar de `390 × 844` a `390 × 560` y volver, sin duplicar el pin. La simulación de reflow a `640 × 420` conserva los cinco paños en flujo.
- [Traza comparativa de Chrome](escalera-paridad/traza-chrome.json): a 390 px, la cortina pasa a 771 px de alto con un recorrido de 439 px. En esta muestra el tiempo total de Paint fue `5.34 → 4.43 ms`, Layout `1.15 → 1.37 ms` y recálculo de estilos `4.44 → 4.96 ms`. No se registraron saltos durante la muestra móvil ni durante los gestos grabados. Escritorio conservó la posición, alto y recorrido de 468 px, y las mismas señales de desplazamiento del pin.
- En la comprobación adicional de **sólo texto al 200 %** a 390 px, Escalera conserva su ancho y deja de fijarse. Hay desborde en otras secciones de la home (principalmente Contacto); su ajuste queda fuera de esta entrega.
- Los gestos son entrada táctil emulada en Chrome, no una prueba en dispositivo físico.

## Evidencia

- [Video: Hero → Escalera → Vacío TUCS y vuelta con touch](escalera-paridad/movil_toque_reversa.webm)
- Misma pose escalonada: [móvil](escalera-paridad/movil.png) · [escritorio](escalera-paridad/escritorio.png)
- [Mediciones por tamaño, pose y gesto](escalera-paridad/controles-chrome.json)
