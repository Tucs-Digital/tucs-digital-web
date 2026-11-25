import { requireAdminPage } from "@/lib/auth/admin-session";
import Link from "next/link";
import { Brand } from "@/components/website/brand";
import { LogoutButton } from "@/components/admin/logout-button";
import { CatalogNav } from "@/components/admin/catalog-nav";
import { editorialMode } from "@/lib/cms/editorial";
import { Workspace } from "@/components/admin/workspace";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  await requireAdminPage();
  const mode = editorialMode();
  return <Workspace
    sidebar={<><Brand /><p className="cms-kicker">Espacio editorial</p><CatalogNav editable={mode !== "off"} /></>}
    header={<><span className="cms-badge">{mode === "emulator" ? "Emulador local" : mode === "production" ? "Producción" : "Solo lectura"}</span>
      <Link href="/">Ver sitio ↗</Link><LogoutButton /></>}>
    {children}
  </Workspace>;
}
