# Restauración selectiva de las fases 3 y 3.1

## Referencias consultadas

- [Fase 3 — recorrido cinematográfico](../fase-3/recorrido-cinematico.webm): hero, portada tipográfica, escalera, pila y llegada a planes.
- [Comparación 3 y 3.1](../fase-3.1/comparativa-3-vs-3.1.webm): ambas composiciones lado a lado. La referencia restaurada es la de la derecha (3.1), con el mismo panorama violeta entre los cinco paneles y la pila más arriba.
- [Fase 3.2 — `raiz-rueda.webm`](../fase-3.2/raiz-rueda.webm) y [mediciones históricas](../fase-3.2/dev-vs-start.json): recorrido directo con Chrome y rueda. No se encontró un archivo separado llamado `raiz-rueda(1).webm`.
- [Versión simplificada — `home_hero_paneles_servicios.webm`](home_hero_paneles_servicios.webm): la placa se anima dentro de su propio recuadro; no aparece la portada a gran escala. Las tarjetas se sustituyen mientras sube toda la sección, sin el relevo de entrada 3D original.
- [Registro de las fases](../../PROGRESS.md). El historial de Git local (`git log --all -- src/components/animations 'src/app/(public)/motion.css' docs/qa`) no contiene revisiones de esos archivos; siguen sin versionarse en este árbol. No se hizo un diff contra un commit inexistente. Se comparó la rama completa todavía presente en el código con las ramas simplificadas y sus grabaciones.

## Qué se recuperó

Se volvió a usar la misma coreografía de escritorio, sin reescribir sus curvas ni sus tiempos. `home-motion.ts` ya no selecciona otra escena con `prefers-reduced-motion`; Lenis acompaña el recorrido original. El umbral original de escritorio sigue siendo `64rem × 38rem`, con `hover` y puntero fino; las escenas se fijan sólo si caben. La variante original compacta usa desplazamiento nativo.

- **Hero:** SplitText por palabras con rotación y entrada escalonada; descripción y CTA; flotación de la laptop, parallax del arte y giro de la órbita al bajar. Ya no se sustituye por máscaras u opacidad.
- **Portada y escalera:** gran «Diseño × Desarrollo», cinco paneles de alto completo con una misma órbita violeta y `pin`/`scrub`. Cuando se unen las piezas, la portada cede y el movimiento revela el texto y la placa del estudio.
- **Servicios:** entrada de una superficie opaca desde `120%` en Y y `−52` en Z, con rotación. Las anteriores retroceden en profundidad, escala y giro. El indicador cambia en el punto de relevo original, también al retroceder.
- **Resto:** planes con giro y entradas escalonadas; línea e iconos del proceso; contacto con perspectiva y prioridad al foco. El portfolio conserva el recorrido horizontal cuando hay dos o más tarjetas, desborde y altura útil. La home actual tiene el estado editorial vacío: no se agregaron casos para la grabación; esa geometría se verificó con una prueba aislada.

## Comparación de la restauración

[Ver la nueva grabación](home_cinematografica_restaurada.webm) (1152 × 720, igual a ambos vídeos individuales). Chrome con ventana y viewport de **1424 × 805 CSS px**, igual al registro de 3.2; Windows comunicaba `reduce` sin emulación. Rueda real del navegador: hero → portada → paneles → placa → pila → vuelta a Ecommerce → planes. Los tiempos de vídeo dependen de la entrada de rueda: la comparación se hace por composición y posición de scroll.

- A **615 px** se midieron desplazamientos de paneles de **267 / 476 / 632 / 720 / 739 px**, iguales al registro de 3.2. Portada de **106,8 px** y paneles de **732 px** de alto en ese viewport.
- A **2280 px** aparece **Sistemas a medida** y a **2040 px** al invertir, **Ecommerce**, igual que en la grabación histórica. Se observó `−30 px` de profundidad en la primera tarjeta al pasar a la tercera.
- Para comparar las dimensiones de 3.1 se repitió a **1440 × 900**: escalera de **468 px**, pila de **1260 px** y tercera tarjeta **124,5 px** por debajo del header a mitad del recorrido (referencia: **125 px**).

Cambios acotados a `home-motion.ts`, `scenes.ts`, `motion.css`, `sections.tsx`, `tests/motion.spec.ts` y documentación. Quedaron la limpieza de timelines/Lenis, el recálculo de fuentes/FAQ, el retorno con Atrás y la prioridad de anclas y teclado. No se cambió Firebase, el CMS ni el diseño editorial.
