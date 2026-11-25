import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/auth/admin-session";
import { catalogs, isCatalog } from "@/lib/cms/catalogs";
import { localCmsEnabled } from "@/lib/firebase/local-cms";
import { ServiceForm } from "@/components/admin/catalog-form";
import { ProjectForm } from "@/components/admin/project-form";
import { PlanForm } from "@/components/admin/plan-form";
import { planServiceOptions } from "@/lib/cms/read";

export default async function NewEntry({ params }: PageProps<"/admin/[catalog]/nuevo">) {
  await requireAdminPage();
  const { catalog } = await params;
  if (!localCmsEnabled() || !isCatalog(catalog)) notFound();
  return <section><p className="cms-kicker">{catalogs[catalog].label} · Alta</p>
    <h1>Nuevo {catalogs[catalog].singular}</h1><p className="cms-intro">La ficha empieza como borrador.</p>
    {catalog === "proyectos" ? <ProjectForm /> : catalog === "servicios" ? <ServiceForm />
      : <PlanForm services={await planServiceOptions()} />}</section>;
}
