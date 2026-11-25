# Servicios · La misma pila 3D en móvil y escritorio

En teléfonos con altura suficiente se monta la pila del escritorio: las tarjetas entran desde abajo, ganan profundidad y dejan las anteriores detrás; el nombre, el indicador y «Ver servicio» siguen a la tarjeta activa incluso al retroceder. Se conservan los mismos materiales, contenido, enlaces y orden. El encabezado y los controles van encima de la pila en el encuadre vertical; en formatos amplios siguen al costado.

## Contrato

- Una sola estructura de tarjetas y un timeline compartido. El tramo móvil usa el scroll nativo mediante un pin por `transform`; escritorio usa su pin original. La pila se monta sólo con más de un servicio y si cabe debajo del encabezado.
- Si el encuadre es muy bajo o el contenido no cabe, los mismos paneles conservan sus materiales, numeración y entrada en profundidad, con enlaces por tarjeta sin fijar la sección. Sin JavaScript se conservan la lista y los enlaces nativos. Con una ficha no se monta un pin; con cero se mantiene el mensaje del catálogo.
- Se vuelve a medir el encaje al redimensionar o al terminar de cargar las fuentes. Atrás restaura el servicio activo aunque la URL de origen tenga `#servicios`.
- Planes, Tecnologías, Proceso y Diferenciadores no se modificaron. No hay cambios al CMS, Firebase real, Contacto ni despliegue. Checkpoint autorizado de **353 archivos** verificados: `Temp/opencode/tucs-servicios-paridad-20261124-162348`, sin `.env.local`.

## Navegador y evidencias

- Lint, typecheck, build y `npm run test:e2e -- --workers=1`: **51/51**. Las tres pruebas nuevas pasaron dos veces cada una (**6/6**). `npm run test:projects:e2e`: **3/3** con Auth y Firestore aislados.
- [Video móvil: cinco tarjetas, reversa y salida hacia Planes](servicios-paridad/movil_pila_reversa.webm). La grabación usa gestos táctiles emulados en Chrome, no un teléfono físico.
- La misma tarjeta en [móvil](servicios-paridad/movil.png) y [escritorio](servicios-paridad/escritorio.png). [Mediciones y poses](servicios-paridad/controles-chrome.json) a 11 tamaños, más paisaje y reflow. También se comprobó tablet táctil a 1024 px y texto al 200 % sin desborde **en Servicios**.
- Las cinco poses de lectura coinciden en ambas preferencias de movimiento y con las de escritorio. Axe A/AA no marcó infracciones en Servicios a 390 px en claro ni oscuro. Ancla, teclado, acceso sin JS, CTA y Atrás cubiertos por `tests/services-stack.spec.ts`.
- [Traza de Chrome](servicios-paridad/traza-chrome.json): el pin de escritorio conserva los **1260 px** y la posición de partida. A 390 px, la pila recorre **1216 px**. Frente a la lista anterior, la muestra puntual dio Paint `5.49 → 8.45 ms`, Layout `0.82 → 0.81 ms` y recálculo de estilos `6.34 → 9.85 ms`. No hubo saltos ni tareas largas registradas durante los tramos medidos.
