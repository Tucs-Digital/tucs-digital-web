import type { Route } from "next";

export const site = {
  name: "TUCS Digital",
  discipline: "Agencia de desarrollo web",
  description: "Diseñamos, desarrollamos y escalamos soluciones digitales a medida.",
} as const;

export const navigation = [
  { href: "/", label: "Inicio" },
  { href: "/servicios", label: "Servicios" },
  { href: "/proyectos", label: "Proyectos" },
  { href: "/nosotros", label: "Nosotros" },
  { href: "/contacto", label: "Contacto" },
] as const satisfies ReadonlyArray<{ href: Route; label: string }>;
