import { requireAdminPage } from "@/lib/auth/admin-session";
import Link from "next/link";
import { ArrowUpRight, UserRound } from "lucide-react";
import { Brand } from "@/components/website/brand";
import { LogoutButton } from "@/components/admin/logout-button";
import { CatalogNav } from "@/components/admin/catalog-nav";
import { editorialMode } from "@/lib/cms/editorial";
import { Workspace } from "@/components/admin/workspace";
import "./workspace.css";
import "./catalog.css";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  await requireAdminPage();
  const mode = editorialMode();
  const environment = mode === "emulator" ? "Emulador local" : mode === "production" ? "Producción" : "Solo lectura";
  return <Workspace
    brand={<Brand />}
    sidebar={<CatalogNav editable={mode !== "off"} />}
    account={<div className="cms-account">
      <span className="cms-avatar"><UserRound aria-hidden="true" size={18} /></span>
      <span><strong>Administrador</strong><small>{environment}</small></span>
      <LogoutButton />
    </div>}
    header={<Link className="cms-site-link" aria-label="Ver sitio" href="/">
      <span>Ver sitio</span><ArrowUpRight size={17} aria-hidden="true" />
    </Link>}>
    {children}
  </Workspace>;
}
