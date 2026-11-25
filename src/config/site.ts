import type { Route } from "next";

export const site = {
  name: "Tucs Digital",
  discipline: "Agencia de desarrollo web",
  description: "Diseñamos, desarrollamos y escalamos soluciones digitales a medida.",
} as const;

// Datos públicos autorizados. El 9 corresponde sólo al enlace móvil de WhatsApp.
export const contact = {
  whatsapp: "https://wa.me/5491144713445",
  phone: { href: "tel:+541144713445", label: "11 4471-3445" },
  instagram: { href: "https://www.instagram.com/tucsdigital/", label: "@tucsdigital" },
} as const;

export const navigation = [
  { href: "/", label: "Inicio" },
  { href: "/servicios", label: "Servicios" },
  { href: "/proyectos", label: "Proyectos" },
  { href: "/nosotros", label: "Nosotros" },
  { href: "/contacto", label: "Contacto" },
] as const satisfies ReadonlyArray<{ href: Route; label: string }>;
