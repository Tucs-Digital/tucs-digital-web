# CMS, seguridad y publicación

## Permisos
Solo usuarios administrativos autorizados pueden crear, editar, publicar y eliminar contenido. Verificar autorización en servidor; no confiar en ocultar botones. Definir roles mínimos (admin/editor) si realmente se requieren.

## CMS
CRUD de proyectos, servicios, precios, páginas y bloques; orden y visibilidad de secciones; biblioteca de medios; SEO; formularios y leads; estados borrador/publicado; preview y auditoría de cambios.

## Seguridad
- Firestore Security Rules con acceso mínimo; probar denegaciones.
- Firebase Admin SDK en servidor únicamente, con verificación de sesión y roles.
- R2 con presigned URLs limitadas; validar MIME, tamaño y nombre de archivo en servidor.
- Zod en fronteras de entrada; sanitizar contenido; evitar HTML libre no confiable.
- Formularios con rate limiting, honeypot o CAPTCHA según necesidad, y protección de datos.
- Secretos solo en variables de entorno; no subir `.env.local`.
- Confirmar explícitamente antes de borrar contenido o modificar reglas en producción.

## Aceptación
Un editor autorizado crea proyecto en borrador, sube imagen, previsualiza, publica y lo ve en la home sin editar código; un visitante no puede consultar borradores ni entrar al CMS.
