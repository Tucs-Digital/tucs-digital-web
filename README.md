# TUCS Digital

Sitio oficial de TUCS Digital en desarrollo. Home editorial, tema persistente, escenas de scroll e infraestructura Firebase (fase 4.1). La web pública arranca sin credenciales.

## Desarrollo local

Con Node.js 24 LTS y npm, desde la raíz:

```sh
npm ci
npm run dev
```

Abrí http://localhost:3000. En PowerShell, si la política local impide ejecutar `npm.ps1`, se puede invocar `npm.cmd` con los mismos argumentos.

Para el CMS local usá el emulador con la membresía autorizada y `npm run dev:cms-local`; el formulario está en `http://127.0.0.1:3000/admin/login`. Auth usa la cuenta real y el panel lee el contenido del emulador. [Procedimiento de desarrollo del CMS](docs/FIREBASE.md#desarrollo-del-cms-con-la-cuenta-existente).

La home inicia automáticamente la coreografía cinematográfica original de escritorio en `/`, con Lenis y escenas fijadas, sin depender de la preferencia de movimiento del sistema. En pantallas compactas o táctiles mantiene la variante móvil original con scroll nativo. [Comparación visual y verificación de la restauración](docs/qa/home-motion/README.md).

## Verificación

```sh
npm run lint
npm run typecheck
npm run build
npx playwright install chromium --only-shell
npm run test:e2e
```

`typecheck` genera los tipos de rutas antes de ejecutar TypeScript. Las pruebas E2E inician la compilación de producción en `127.0.0.1:3210` y cierran el servidor al terminar. Para inspeccionar el build manualmente, ejecutá `npm start`.

## Organización

- `src/app/(public)`: rutas `/`, `/servicios`, `/proyectos`, `/nosotros`, `/contacto` y layout público compartido.
- `src/components/website`: marca, navegación, selector de tema, footer, hero, enlaces y plantilla de página.
- `src/components/website/home/`: presentación por tipo de sección, tarjetas, preguntas y brief descargable. `src/lib/content/home.ts` contiene el documento editorial tipado: orden, visibilidad y contenido.
- `src/components/animations/`: carga diferida de GSAP, SplitText y ScrollTrigger y sincronización de Lenis. Las escenas de la home se montan con ambas preferencias de movimiento del sistema; pantallas táctiles o compactas conservan sus variantes animadas con scroll nativo. El HTML inicial se puede leer sin JavaScript. Ver [política y QA de movimiento](docs/GSAP-PLAYBOOK.md#política-de-movimiento-de-la-home).
- `src/config/site.ts`: identidad y navegación común. `src/app/globals.css` reutiliza los tokens originales de `styles/theme.css`.
- `public/assets`: logos PNG, órbitas y `brand/laptop-editorial.webp`, un recorte 2D del equipo de `references/visual-reference.png`, con máscara alfa. Los mockups no se sirven como páginas ni fondos. Manrope se sirve localmente.
- `tests/`: navegación, teclado, tema, responsive, lectura sin JavaScript, generación del brief y auditorías automáticas con axe.
- `docs/PROGRESS.md`: estado, decisiones y verificaciones. `TUCS-Digital-OpenCode-Plan-Maestro.md` define la secuencia de fases.

## Configuración

El tema inicial es oscuro. **Sistema** responde a cambios del sistema operativo incluso con la página abierta; la preferencia se conserva en `localStorage` bajo `tucs-theme`.

`.env.example` lista las variables de entorno. [Configuración de Firebase, modelo, permisos y pruebas locales](docs/FIREBASE.md). `npm run firebase:check` verifica la configuración sin conectarse. `npm run test:firestore` requiere el puerto del emulador libre: no ejecutarlo sobre la instancia de trabajo. En el CMS local, `/admin/proyectos` y `/admin/servicios` permiten gestionar fichas, precios, orden y estado de publicación. `npm run test:cms` usa un emulador de pruebas separado en el puerto 8156. Contenido global, R2, correo y publicación en Vercel quedan pendientes.
