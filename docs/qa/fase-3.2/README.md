# Probar la experiencia cinematográfica en `/`

> **Registro histórico.** Para el comportamiento actual, consultar la [restauración de la coreografía original](../home-motion/README.md). Las variantes según `reduce` descritas abajo ya no se usan en `/`.

Abrí http://localhost:3000/ (`npm run dev`). En la implementación descrita aquí, GSAP ya se inicializaba con cualquier preferencia, pero `reduce` aún seleccionaba una variante visual distinta:

- **`no-preference`, escritorio compatible:** SplitText en el hero, Lenis y ScrollTrigger. La rueda mueve la escalera y recorre las tarjetas fijadas. El tema no selecciona otras animaciones.
- **`no-preference`, pantalla compacta o puntero táctil:** escenas adaptadas y scroll nativo, sin pinning de escritorio. El criterio existente para escritorio es al menos `64rem × 38rem` (1024 × 608 CSS px con base de 16 px), `hover: hover`, `pointer: fine` y espacio para la sección bajo la cabecera.
- **`reduce`:** las palabras se descubren por máscara, entra la laptop y la escalera revela toda la placa del estudio. En escritorio compatible las cinco tarjetas de servicios se relevan con la rueda, en ambos sentidos y sin fijar la sección; en pantallas compactas permanecen en una lista. Planes, proceso y contacto conservan el scroll nativo. [Grabación en Chrome con la preferencia real de Windows](../home-motion/home_hero_paneles_servicios.webm).

## Por qué Chrome informa `reduce` aquí

La consulta de sólo lectura a Windows `SystemParametersInfo(SPI_GETCLIENTAREAANIMATION)` tuvo éxito y devolvió **0**: las animaciones del área de cliente están desactivadas en esta sesión. [Chromium para Windows](https://github.com/chromium/chromium/blob/main/ui/gfx/animation/animation_win.cc) obtiene la preferencia invirtiendo precisamente ese valor. No se detectó un argumento de arranque `--force-prefers-reduced-motion` en el proceso principal de Chrome inspeccionado. La aplicación no puede distinguir si la preferencia comunicada procede de Windows o de una emulación de DevTools; tampoco modifica los ajustes del equipo.

## Cómo comparar ambas coreografías (opcional para QA)

1. **Windows 11:** Configuración → Accesibilidad → Efectos visuales → activar **Efectos de animación**. En Windows 10: Configuración → Accesibilidad → Pantalla → **Mostrar animaciones en Windows**. Volvé a Chrome y recargá `/`. Si el valor no se actualiza, verificá que DevTools esté en *No emulation* y cerrá y volvé a abrir Chrome.
2. **Sólo para una prueba en Chrome:** en DevTools presioná `Ctrl+Shift+P`, buscá **Show Rendering** («Mostrar renderizado») y en **Emulate CSS media feature prefers-reduced-motion** elegí `no-preference`. `reduce` permite probar la alternativa accesible; *No emulation* vuelve al ajuste de Windows. Usá DevTools desacopladas si al abrirlas el viewport cae por debajo del breakpoint. [Referencia de Chrome](https://developer.chrome.com/docs/devtools/rendering/emulate-css/#emulate_css_media_feature_prefers-reduced-motion).
3. En una ventana amplia, al 100 % de zoom y sin emulación táctil, bajá con la rueda: el hero da paso a los cinco paneles; luego aparecen Desarrollo web, Ecommerce y Sistemas a medida. Retrocedé hasta Ecommerce y cambiá el tema. Recargar en la pila, o entrar a Servicios y regresar con **Atrás**, debe conservar el punto de la escena. No es necesario pulsar ningún botón de activación en la web.

Para verificar lo que ve el sitio, ejecutá en la consola:

```js
({
  reduce: matchMedia("(prefers-reduced-motion: reduce)").matches,
  viewport: [innerWidth, innerHeight],
  modo: document.querySelector(".cinematic-home")?.dataset.cinema,
  estado: document.querySelector(".cinematic-home")?.dataset.motionState,
  pins: document.querySelectorAll(".pin-spacer").length,
  lenis: document.documentElement.classList.contains("lenis")
})
```

En esta home sin galería con desborde: `ready/desktop`, dos pins y Lenis en escritorio completo; `ready/compact`, cero pins y sin Lenis en compacto; `ready/reduced`, SplitText activo y cero pins con movimiento reducido. `unavailable` señala un fallo de inicialización, no una preferencia de Windows.

Para comparar el build, ejecutá `npm run build` y después `npm run start -- --port 3267`. Abrí http://localhost:3267/ con el mismo viewport y preferencia.

## Validación histórica de fase 3.2 (anterior al arranque automático con `reduce`)

- [Recorrido desde `/` en desarrollo](raiz-rueda.webm) y [grabación de referencia](../auditoria-localhost/localhost-dev-rueda.webm). Se revisaron ambos videos y sus mediciones a 1424 × 805: misma secuencia de hero, escalera y tarjetas; **Sistemas a medida** en `scrollY=2280` y **Ecommerce** al retroceder a `2040`. No se compara el segundo exacto: son grabaciones en tiempo real con entrada de rueda, no una timeline de video.
- [Resultados de desarrollo y producción](dev-vs-start.json). En Chrome instalado con ventana se leyó primero la preferencia de Windows sin emulación (`reduce`). Luego se probó un arranque de `/` con cada valor de la media feature, manteniendo el viewport y la entrada. Con `no-preference`: 5 palabras de SplitText, 2 pins y 7 ScrollTriggers con referencias conectadas. Al salir quedaron 0 triggers y al volver 7; recarga, Atrás y cambio Dark/Light conservaron el paso. Con `reduce`: 0 pins, 0 palabras divididas y sin Lenis, también al cambiar en vivo. No hubo errores ni advertencias de consola en esos recorridos.
- `npm run lint`, `npm run typecheck`, `npm run build` y **16/16 E2E** aprobados. Entre ellos, scroll móvil nativo, cambios de preferencia, restauración al volver, navegación por teclado y ausencia de desborde en los anchos probados.
