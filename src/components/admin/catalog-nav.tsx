"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FolderOpen, House, Palette, Rocket, Tags } from "lucide-react";
import { catalogs } from "@/lib/cms/catalogs";

const links = [
  { ...catalogs.servicios, icon: Rocket },
  { ...catalogs.proyectos, icon: FolderOpen },
  { ...catalogs.planes, icon: Tags },
] as const;

export function CatalogNav({ editable }: { editable: boolean }) {
  const pathname = usePathname();
  return <nav aria-label="Navegación administrativa" className="cms-nav">
    <Link href="/admin" aria-current={pathname === "/admin" ? "page" : undefined}>
      <House aria-hidden="true" size={18} />Dashboard
    </Link>
    <div className="cms-nav-group" role="group" aria-labelledby="cms-nav-content">
      <p id="cms-nav-content">Contenido</p>
      {links.filter(link => editable || link.path !== catalogs.planes.path).map(({ label, path, icon: Icon }) => {
        const current = pathname === path ? "page" : pathname.startsWith(`${path}/`) ? "location" : undefined;
        return <Link key={path} href={path} aria-current={current}>
          <Icon aria-hidden="true" size={18} />{label}
        </Link>;
      })}
    </div>
    {editable && <div className="cms-nav-group" role="group" aria-labelledby="cms-nav-settings">
      <p id="cms-nav-settings">Configuración</p>
      <Link href="/admin/apariencia" aria-current={pathname === "/admin/apariencia" ? "page" : undefined}>
        <Palette aria-hidden="true" size={18} />Apariencia
      </Link>
    </div>}
  </nav>;
}
