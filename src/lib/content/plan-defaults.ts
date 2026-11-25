// Modalidades vigentes, sin importes. Fuera del perfil CMS conservan la
// presentación histórica; en el emulador sólo se usan para la carga inicial.
export const planDefaults = [
  { id: "presencia", serviceSlug: "web", title: "Presencia web", inclusions: ["Sitio de presentación", "Arquitectura de contenidos", "Diseño adaptable"] },
  { id: "tienda", serviceSlug: "ecommerce", title: "Tienda digital", inclusions: ["Catálogo de productos", "Recorrido de compra", "Integraciones de pago"] },
  { id: "producto", serviceSlug: "sistemas", title: "Producto a medida", inclusions: ["Flujos específicos", "Roles y herramientas", "Integraciones de sistemas"] },
] as const;
export const baselinePlanScope = "El alcance se define después de conocer tu proyecto.";
