# D1 · Ajuste del Hero, CTA y canales de contacto

## Diseño e implementación

- El plano de puntero del Hero incluye la notebook, el texto y ambos CTA. El giro máximo de puntero aumenta de ±4.5°/±6.5° a ±9°/±14° (X/Y) con recuperación suave al salir. No cambia la inclinación táctil, la entrada ni el scrub. Es la imagen existente en perspectiva, no un modelo 360°.
- Magnetismo selectivo en «Solicitar presupuesto» (Hero y cabecera), WhatsApp principal y «Enviar mi proyecto». Sólo se mueve su contenido interior (hasta 8 px en X y 4 px en Y); botón, área de clic y contorno de foco no se mueven por el efecto. Los CTA secundarios tienen desplazamiento del icono o realce de texto y una respuesta al toque. Navegación, selectores, FAQ y radios conservan su interacción original.
- Los destinos de Hero se mantienen: `/contacto` y `/proyectos`. `/contacto` prioriza WhatsApp y mantiene «Preparar mi brief». Los tres canales de `src/config/site.ts` aparecen en esa página y el footer; el acceso rápido a WhatsApp aparece junto al brief de la home. El `9` de móvil argentino se usa sólo para WhatsApp, no para `tel:`.
- Implementación: `src/components/animations/hero-cinema.ts`, `src/components/website/{cta-motion,action-link,contact-channels}.tsx`, componentes públicos de CTA, `/contacto`, `cta.css` y `contact-channels.css`. `tests/public-cta.spec.ts` cubre puntero, hitbox, foco, pulsación táctil y enlaces sin JavaScript.
- Checkpoint local verificado de 329 archivos en `Temp/opencode/tucs-hero-cta-20261124-152010`, sin `.env.local`. Sin cambios a las escenas vecinas, el envío del brief, Firebase real ni despliegue.

## Navegador y evidencia

- `npm run lint`, `npm run typecheck`, `npm run build` y `npm run test:e2e -- --workers=1`: **45/45**. El caso de presión táctil pasó además **2/2** en aislamiento.
- Chrome: home, `/contacto` y ficha de servicio en **11 tamaños más paisaje**, sin desborde. Axe A/AA sin hallazgos en Contacto y footer en claro móvil y oscuro desktop. Los canales y el enlace al brief se comprobaron sin JavaScript y sin llamar ni enviar mensajes.
- `npm run test:projects:e2e`: **3/3** con Auth y Firestore aislados, incluidos CTA de Servicios, Planes y Proyectos. Se verificó en el emulador de revisión que la home etiqueta sus enlaces de acción activos, incluidas las fichas de proyectos publicadas.
- Con ambas preferencias, las muestras de giro Y al pasar por notebook → CTA principal → CTA secundario → salida dieron los mismos coeficientes `m13`: `−0.227 → 0.173 → 0.108 → 0`. Cien movimientos dentro del CTA principal, una vez asentado, no produjeron layouts ni tareas superiores a 50 ms en la muestra local. La pulsación táctil emulada vuelve al estado neutro al empezar el scroll, sin activar el enlace.
- [Video de giro y CTA en escritorio](hero-cta/hero_giro_cta_contacto.webm) · [Video táctil](hero-cta/cta_touch_contacto.webm) · [Contacto y footer en móvil](hero-cta/contacto_movil.png) · [Mediciones](hero-cta/cta-verificacion.json)
