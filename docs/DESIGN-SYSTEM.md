# Diseño y experiencia visual

## Referencias
`home_dark.png` y `home_light.png` son objetivos visuales del sitio público; `panel_control.png` es referencia del admin. Priorizar jerarquía, espaciado, tipografía, composición y respuesta mobile; no copiar métricas ni precios ficticios.

## Identidad
Usar logo original de `logos/`. Paleta de partida del plan maestro: fondo oscuro casi negro, superficies grafito-violeta, violeta principal y acentos lilas. Verificar los colores del pack y consolidarlos en tokens CSS, no distribuir hexadecimales por componentes.

## Temas
Dark, Light y System; selector accesible en navbar; preferencia persistente sin flash de tema. Probar contraste de texto y controles en ambos temas. El admin puede usar tema claro como preferencia inicial, pero debe ser consistente con la elección del usuario.

## Layout
Desktop con hero cinematográfico, grandes titulares y composiciones en capas; mobile rediseñado, no simplemente escalado. Header fijo, navegación accesible, CTAs claros. Mantener jerarquía comercial de servicios, precios, proyectos y contacto.

## Recursos
Conservar originales. Copiar solo assets necesarios a `public/assets`; optimizar tamaño y formatos; agregar alt correcto. No utilizar imágenes de los mockups como interfaces. Si falta render 3D de laptop, implementar una alternativa CSS/HTML o dejar tarea documentada; no afirmar que existe.
