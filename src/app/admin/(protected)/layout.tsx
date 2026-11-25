import { requireAdminPage } from "@/lib/auth/admin-session";
import Link from "next/link";
import { Brand } from "@/components/website/brand";
import { LogoutButton } from "@/components/admin/logout-button";
import { CatalogNav } from "@/components/admin/catalog-nav";
import { localCmsEnabled } from "@/lib/firebase/local-cms";
import { Workspace } from "@/components/admin/workspace";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  await requireAdminPage();
  const local = localCmsEnabled();
  return <Workspace
    sidebar={<><Brand /><p className="cms-kicker">Espacio editorial</p><CatalogNav local={local} /></>}
    header={<><span className="cms-badge">{local ? "Emulador local" : "Solo lectura"}</span>
      <Link href="/">Ver sitio ↗</Link><LogoutButton /></>}>
    {children}
  </Workspace>;
}
