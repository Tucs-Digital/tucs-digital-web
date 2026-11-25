# Envío de proyectos desde la home

## Canales públicos

`src/config/site.ts` mantiene los enlaces autorizados: [WhatsApp](https://wa.me/5491144713445), [llamada al 11 4471-3445](tel:+541144713445) e [Instagram @tucsdigital](https://www.instagram.com/tucsdigital/). La página `/contacto` prioriza WhatsApp y mantiene el acceso al brief; la home ofrece WhatsApp al lado de la introducción a Contacto, y el footer comparte los tres canales. Son enlaces nativos: no rellenan mensajes, no envían datos del brief y no requieren JavaScript.

## Formulario

El botón **Enviar mi proyecto** llama a `POST /api/contact`. El servidor valida los campos y el servicio elegido con Zod y envía un correo de texto vía Resend. La dirección ingresada se usa como `Reply-To`, no como remitente. La interfaz confirma el envío sólo si Resend acepta la solicitud y devuelve un identificador; eso no verifica la entrega en la bandeja.

## Configuración privada

Definí estas variables **sólo en el servidor** (`.env.local` para desarrollo y variables del entorno para producción):

- `RESEND_API_KEY`: clave de Resend con permiso de envío.
- `RESEND_FROM_EMAIL`: dirección remitente de un dominio autorizado en Resend.
- `CONTACT_TO_EMAIL`: dirección real en la que TUCS Digital quiere recibir los proyectos.

Reiniciá el servidor después de configurar las variables. Si falta alguna, el endpoint devuelve `503`. Una vez configurado, enviá un proyecto de prueba, verificá la confirmación en la web, comprobá la llegada al destinatario elegido y probá la respuesta por correo.

**Descargar resumen** genera el `.txt` localmente. No llama al endpoint ni almacena datos. El envío tampoco escribe en Firebase o en el CMS.

## Protección

El endpoint exige JSON y el mismo origen, limita el cuerpo a 16 KiB, valida un señuelo y aplica límites por dirección y global por proceso. La clave de idempotencia evita reenviar el mismo contenido en reintentos durante la ventana de Resend. En producción con varias instancias, agregá un límite compartido o en el perímetro si el volumen o el riesgo lo requieren; la memoria del proceso no coordina instancias. Los mensajes públicos nunca incluyen detalles del proveedor ni los datos ingresados.
