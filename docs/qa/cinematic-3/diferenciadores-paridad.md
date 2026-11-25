# Diferenciadores · El mismo abanico 3D en móvil y escritorio

Los tres planos de escritorio nacen del final de Proceso, se abren en profundidad y se retiran para dar paso a FAQ. «Claridad de alcance», «Diseño accesible» y «Continuidad técnica» se mantienen en ese orden. En vertical se escalonan sin achicar el texto; en formatos anchos conservan las tres columnas.

## Alcance

- El montaje usa un único timeline para pliegue, abanico, luz y cierre. El móvil fija la escena con `transform` sólo cuando cabe debajo del encabezado, sin capturar gestos ni instalar Lenis. En alturas bajas o con texto ampliado, el abanico mantiene una fase de lectura mientras la escena se desplaza en flujo.
- Las tres curvas de entrada parten de los extremos reales de los ramales de Proceso. El trazo compacto conserva valores fraccionarios durante el gesto; no salta de un estado al siguiente. La salida conserva las tres líneas de escritorio y deja libre el acordeón de FAQ.
- El marcado y los textos se mantienen; los tres puntos se pueden leer sin JavaScript. Proceso, FAQ, Planes, CMS, Contacto y Firebase real no se modificaron. No hubo despliegue.
- Checkpoint: `Temp/opencode/tucs-diferenciadores-paridad-20261124-190718`, 374 archivos, historial y parches verificados, sin `.env.local`.

## Verificación

- `npm run lint`, `npm run typecheck`, `npm run build` y `npm run test:e2e -- --workers=1`: **60/60**. Las tres pruebas nuevas pasaron dos veces cada una (**6/6**).
- `tests/decision-triptych.spec.ts` compara el abanico y la luz en escritorio y móvil, la reversa con ambas preferencias de movimiento, los extremos de los SVG, el giro de pantalla, el teclado en FAQ y la lectura sin JavaScript.
- Chrome: 11 tamaños previstos, más paisaje y reflow. Se mantiene la lectura con texto al 200 % a 320 y 390 px, sin fijar el tríptico; esa prueba no certifica el reflow de otras secciones. Axe A/AA no reportó infracciones en la pose central, en claro y oscuro. Los gestos se probaron en Chrome con emulación táctil, no en un teléfono físico.
- [Traza comparativa con el checkpoint](diferenciadores-paridad/traza-chrome.json): escritorio conserva ubicación, altura del tríptico y los **999 px** de pin a 1440 × 900. Móvil a 390 × 844 recorre **937 px**. En la muestra móvil puntual, Paint `5.72 → 4.51 ms`, Layout `3.62 → 2.80 ms` y recálculo de estilos `9.32 → 8.79 ms`. No se registraron saltos ni tareas largas en las muestras comparativa y táctil.

## Evidencia

- [Proceso → abanico → FAQ y reversa con touch](diferenciadores-paridad/abanico_tactil_reversa.webm).
- Misma pose abierta: [móvil](diferenciadores-paridad/movil.png) · [escritorio](diferenciadores-paridad/escritorio.png).
- [Encuadres, poses y mediciones táctiles](diferenciadores-paridad/controles-chrome.json).
