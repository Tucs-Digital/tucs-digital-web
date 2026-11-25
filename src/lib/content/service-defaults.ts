// La copia editorial vigente se usa para la migración local y para el contrato
// independiente del brief (IDs de área). No es un fallback de un catálogo activo.
export const serviceDefaults = [
  { id: "web", title: "Desarrollo web", text: "Sitios que ordenan tu contenido y facilitan el próximo paso.", icon: "web" },
  { id: "ecommerce", title: "Ecommerce", text: "Catálogos, compras y pagos pensados como una sola experiencia.", icon: "cart" },
  { id: "sistemas", title: "Sistemas a medida", text: "Herramientas que siguen la lógica de tu negocio.", icon: "layers" },
  { id: "automatizacion", title: "Automatización", text: "Conexiones entre tareas, datos y equipos.", icon: "bolt" },
  { id: "consultoria", title: "Consultoría", text: "Una mirada técnica para decidir por dónde empezar.", icon: "strategy" },
] as const;

export type BriefArea = (typeof serviceDefaults)[number]["id"];
