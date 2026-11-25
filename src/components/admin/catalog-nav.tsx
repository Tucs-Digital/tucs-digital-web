"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Layers, BriefcaseBusiness, Tags } from "lucide-react";
import { catalogs } from "@/lib/cms/catalogs";

const links = [
  { label: "Dashboard", path: "/admin", icon: LayoutDashboard },
  { ...catalogs.proyectos, icon: Layers },
  { ...catalogs.servicios, icon: BriefcaseBusiness },
  { ...catalogs.planes, icon: Tags },
] as const;

export function CatalogNav({ editable }: { editable: boolean }) {
  const pathname = usePathname();
  return <nav aria-label="Navegación administrativa" className="cms-nav">{links.filter(link => editable || link.path !== catalogs.planes.path).map(({ label, path, icon: Icon }) => {
    const exact = pathname === path;
    const active = exact || (path !== "/admin" && pathname.startsWith(`${path}/`));
    return <Link key={path} href={path} aria-current={active ? exact ? "page" : "location" : undefined}>
      <Icon aria-hidden="true" size={18} />{label}
    </Link>;
  })}</nav>;
}
