# Instalación del pack de instrucciones OpenCode

1. Extraer el ZIP en `Documentos/GitHub/tucsdigital/web/`, fusionando las carpetas y conservando los archivos existentes. No reemplazar archivos con el mismo nombre sin revisarlos.
2. Confirmar que `AGENTS.md` está en la raíz de `web/`, junto al plan maestro.
3. Abrir OpenCode desde esa raíz. Pedir primero auditoría sin escritura: `Leé AGENTS.md y ejecutá una auditoría Git sin modificar nada`.
4. Resolver la decisión sobre los 768 archivos eliminados antes de activar Build.
5. Una vez autorizada la migración, avanzar una fase por vez.

## Respuesta sugerida al agente actual
«Todavía NO autorizo que borres, restaures ni sobrescribas los 768 archivos. Primero verificá el estado Git y proponé un respaldo o rama segura. Quiero que la nueva web se desarrolle en esta carpeta, pero necesito preservar el historial y poder recuperar el sitio anterior. Mostrame los comandos exactos y pedime confirmación antes de ejecutarlos. Luego trabajaremos en Build solo con fases 0 y 1».

## Nota sobre comandos
Los archivos `.opencode/commands/*.md` son prompts reutilizables. Su reconocimiento y sintaxis exacta pueden depender de la versión de OpenCode; si no aparecen como comandos, copiar su contenido directamente al chat del agente. `AGENTS.md` es la fuente principal de instrucciones.
