import { notFound } from "next/navigation";
import { isCatalog } from "@/lib/cms/catalogs";
import { readServiceEditor, readProjectEditor, readPlanEditor, planServiceOptions } from "@/lib/cms/read";
import { ServiceForm } from "@/components/admin/catalog-form";
import { ProjectForm } from "@/components/admin/project-form";
import { PlanForm } from "@/components/admin/plan-form";
import { EditorHeading } from "@/components/admin/editor-heading";
import { serviceImageStorageAvailable } from "@/lib/r2/service-storage";

export default async function EditEntry({ params }: PageProps<"/admin/[catalog]/editar/[slug]">) {
  const { catalog, slug } = await params;
  if (!isCatalog(catalog)) notFound();
  if (catalog === "proyectos") {
    const entry = await readProjectEditor(slug);
    return <section><EditorHeading kind={catalog} editing />
      <ProjectForm key={`${slug}:${entry.version}`} entry={entry} /></section>;
  }
  if (catalog === "planes") {
    const [entry, services] = await Promise.all([readPlanEditor(slug), planServiceOptions()]);
    return <section><EditorHeading kind={catalog} editing />
      <PlanForm key={`${slug}:${entry.version}`} entry={entry} services={services} /></section>;
  }
  const [entry, related] = await Promise.all([readServiceEditor(slug), planServiceOptions()]);
  return <section><EditorHeading kind={catalog} editing />
    <ServiceForm key={`${slug}:${entry.version}`} entry={entry} imagesEnabled={serviceImageStorageAvailable()} related={related} /></section>;
}
