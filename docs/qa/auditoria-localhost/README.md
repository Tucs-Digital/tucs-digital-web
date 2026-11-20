# Auditoría: el video de fase 3.1 frente a localhost

**Resultado:** se reprodujo la diferencia antes de editar. El navegador local y el que produjo la comparativa no estaban presentando la misma preferencia de movimiento. Con condiciones iguales, `next dev` y `next start` sí ejecutan las mismas escenas. Además había dos fallos de restauración de la posición/indicador que afectaban a ambos modos.

## Repetirlo manualmente (instrucciones históricas de la auditoría)

**Desde la fase 3.2, `?motion=full` ya no tiene efecto.** Esta sección registra las condiciones del video anterior. Para reproducir el mismo recorrido hoy, usá `/` y la [guía vigente de Windows y Chrome](../fase-3.2/README.md).

1. Desde la raíz, ejecutá `npm run dev` si el servidor no está iniciado. Abrí **http://localhost:3000/** en Chrome de escritorio, al 100 % de zoom, sin emulación táctil. En esa URL el sitio sigue al sistema. Si `matchMedia('(prefers-reduced-motion: reduce)').matches` devuelve `true`, es correcto ver tarjetas en lista y scroll nativo.
2. Para ver el recorrido completo con esa misma configuración de Windows, abrí **http://localhost:3000/?motion=full**. Es una elección explícita de vista previa sólo en `localhost`, `127.0.0.1` o `[::1]`. No se guarda en el navegador ni obliga a otros visitantes a activar movimiento. Quitar el parámetro devuelve el control al sistema, también al pulsar Inicio. En producción pública no hay excepción.
3. Para igualar la grabación directa, usá un **viewport de contenido de 1424 × 805 CSS px**, puntero fino con hover, tema oscuro y scroll inicial arriba. La fase 3.1 original se capturó a 1440 × 900. El breakpoint existente es **64rem de ancho y 38rem de alto** (1024 × 608 con tamaño base de 16 px); la sección también debe caber bajo la cabecera. Acoplar DevTools o cambiar zoom puede cruzar el umbral. Móvil/compacto mantiene desplazamiento nativo, incluso en la URL de vista previa.
4. Con la rueda sobre la página, bajá desde el hero. El estudio se fija, los cinco tramos forman la órbita y descubren la presentación. Seguí hasta ver **Ecommerce → Sistemas a medida**. Volvé hacia arriba hasta **Ecommerce** y cambiá a Claro. El paso no debe moverse. Recargá; la tarjeta y su indicador deben seguir coincidiendo. Entrá a Servicios por el navbar y usá **Atrás**: se recupera el punto de la escena. Un enlace nuevo a Inicio no es un Atrás.
5. Para comparar producción sin detener desarrollo, en otra terminal ejecutá `npm run build` y `npm run start -- --port 3267`. Repetí en **http://localhost:3267/?motion=full** con la misma ventana, zoom y tema. No hace falta Playwright para estos pasos. El progreso responde a la distancia recorrida: una rueda rápida no dura lo mismo que una lenta.

Diagnóstico de sólo lectura en la consola de la home:

```js
({
  viewport: [innerWidth, innerHeight],
  reduce: matchMedia("(prefers-reduced-motion: reduce)").matches,
  punteroFino: matchMedia("(pointer: fine) and (hover: hover)").matches,
  estado: document.querySelector(".cinematic-home")?.dataset.motionState,
  origen: document.querySelector(".cinematic-home")?.dataset.motionSource,
  modo: document.querySelector(".cinematic-home")?.dataset.cinema,
  lenis: document.documentElement.classList.contains("lenis"),
  pins: [...document.querySelectorAll(".pin-spacer")].map(el => el.className),
  tarjeta: document.querySelector(".stack-titles .current")?.textContent
})
```

## Qué se reprodujo y qué se corrigió

- **La comparativa no era una toma manual.** El generador pedía explícitamente 1440 × 900, avanzaba `window.scrollTo` 17 px por fotograma y componía las tomas a 24 fps. Eso prueba la geometría de las escenas, no el ritmo de la rueda ni la preferencia efectiva del navegador de una persona. No hay un temporizador de 17 px/24 fps ni una rama Playwright en la aplicación.
- **Preferencia efectiva:** en Chrome instalado con ventana y perfil aislado, sin emular CSS, `reduce` era `true` en ambos servidores: 0 pins y 0 palabras divididas. En la comparación previa a 1440 × 900, cambiando sólo a `no-preference`, ambos generaban 2 pins y 5 palabras. A 1280 × 600, con movimiento permitido, ambos aplicaban la versión compacta. Esto diagnostica la configuración observada en este equipo, no la de todo perfil o dispositivo.
- **Recarga en la pila:** a 1440 × 900, desde Ecommerce (`scrollY=2130`), Chrome restauraba primero el documento estático. Al insertarse los espaciadores, el anclaje nativo compensaba el layout y desplazaba la página a 2768 px. Independientemente, `ScrollTrigger.refresh()` volvía transitoriamente al inicio para medir y restauraba el progreso sin volver a llamar al `onUpdate` del indicador. Se excluyó la raíz cinematográfica del anclaje automático y se sincronizó el indicador en `onRefresh`. No se desactivó la restauración nativa de todo el sitio.
- **Atrás desde una ruta:** la geometría estática inicial tampoco tenía los espaciadores cuando Next restauraba la entrada anterior. Ahora, al salir mediante un enlace interno desde un pin activo, se guarda su identificador y progreso en **esa entrada** de History. Se consume una vez tras medir; los enlaces con fragmento y la interacción temprana tienen prioridad. En el recorrido final, recarga y Atrás conservaron **Ecommerce a 2040 px** tanto en dev como en producción.
- **Inicialización y limpieza:** GSAP y ScrollTrigger 3.15.1, una instancia de Lenis por montaje de escritorio, `autoRaf:false` y un solo ticker con conversión segundos → milisegundos. Se inspeccionó `ScrollTrigger.getAll()` del módulo cargado en cada navegador: **7 triggers en Inicio, 0 al salir, 7 al regresar**, todos con referencias conectadas en la home. Strict Mode permanece activado por defecto en desarrollo. La carga diferida sigue cancelando montajes obsoletos; el contenido se prerenderiza y la lectura de la URL queda en un controlador cliente sin interfaz.
- **Consola:** antes se registró un 404 de `/favicon.ico`; se agregó `src/app/icon.png` a partir del logo original. En un log previo del servidor también aparecía un aviso en `/contacto` por `cz-shortcut-listen` añadido a `<body>`: ese atributo no procede del layout del proyecto y el aviso no se reprodujo en el perfil limpio. No se ocultó con `suppressHydrationWarning` en el body. Las dos sesiones finales de la home terminaron sin warnings, errores de consola ni excepciones de página.

## Evidencia

- [Grabación directa en localhost:3000, desarrollo (WebM)](localhost-dev-rueda.webm). Chrome 157 instalado, ventana normal, `navigator.webdriver=false`, sin cambiar su preferencia CSS. Rueda enviada a la pestaña mediante DevTools Protocol, captura en tiempo real: sin `scrollTo`, montaje lado a lado ni espera por fotograma. La entrada es automatizada; no se presenta como una grabación de una mano usando el mouse.
- [Observaciones antes de la corrección](antes.json) y [mediciones finales de desarrollo y producción](dev-vs-start.json). Incluyen viewport, preferencia, posiciones, registro de triggers, transiciones de ruta, tema y consola.
- `npm run lint`, `npm run typecheck`, `npm run build` y `npm run test:e2e`: aprobados. **15/15** casos sobre el build final, incluido el nuevo recorrido con rueda, recarga, Atrás y salida de la vista previa.
