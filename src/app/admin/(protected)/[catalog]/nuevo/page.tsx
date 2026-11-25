import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/auth/admin-session";
import { isCatalog } from "@/lib/cms/catalogs";
import { editorialEnabled } from "@/lib/cms/editorial";
import { ServiceForm } from "@/components/admin/catalog-form";
import { ProjectForm } from "@/components/admin/project-form";
import { PlanForm } from "@/components/admin/plan-form";
import { EditorHeading } from "@/components/admin/editor-heading";
import { serviceImageStorageAvailable } from "@/lib/r2/service-storage";
import { planServiceOptions } from "@/lib/cms/read";

export default async function NewEntry({ params }: PageProps<"/admin/[catalog]/nuevo">) {
  await requireAdminPage();
  const { catalog } = await params;
  if (!editorialEnabled() || !isCatalog(catalog)) notFound();
  return <section><EditorHeading kind={catalog} />
    {catalog === "proyectos" ? <ProjectForm /> : catalog === "servicios" ? <ServiceForm imagesEnabled={serviceImageStorageAvailable()} related={await planServiceOptions()} />
      : <PlanForm services={await planServiceOptions()} />}</section>;
}
