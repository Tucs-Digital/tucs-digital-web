export const catalogs = {
  proyectos: { collection: "projects", label: "Proyectos", singular: "proyecto", path: "/admin/proyectos", titleKey: "title" },
  servicios: { collection: "services", label: "Servicios", singular: "servicio", path: "/admin/servicios", titleKey: "name" },
  planes: { collection: "plans", label: "Planes", singular: "plan", path: "/admin/planes", titleKey: "title" },
} as const;

export type Catalog = keyof typeof catalogs;
export function isCatalog(value: unknown): value is Catalog {
  return value === "proyectos" || value === "servicios" || value === "planes";
}

export const statusLabels = { draft: "Borrador", published: "Publicado", archived: "Archivado" } as const;
export type CatalogStatus = keyof typeof statusLabels;
export function isCatalogStatus(value: unknown): value is CatalogStatus {
  return value === "draft" || value === "published" || value === "archived";
}
export const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export function validSlug(value: unknown): value is string {
  return typeof value === "string" && value.length <= 100 && slugPattern.test(value);
}
