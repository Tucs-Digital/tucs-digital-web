import { notFound } from "next/navigation";
import { isCatalog } from "@/lib/cms/catalogs";
import { readServiceEditor, readProjectEditor, readPlanEditor, planServiceOptions } from "@/lib/cms/read";
import { ServiceForm } from "@/components/admin/catalog-form";
import { ProjectForm } from "@/components/admin/project-form";
import { PlanForm } from "@/components/admin/plan-form";
import { EditorHeading } from "@/components/admin/editor-heading";
import { serviceImageStorageAvailable } from "@/lib/r2/service-storage";
import { readPublishedPlans } from "@/lib/cms/public-plans";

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
  const entry = await readServiceEditor(slug);
  const [related, plans] = await Promise.all([planServiceOptions(), readPublishedPlans([slug])]);
  return <section><EditorHeading kind={catalog} editing />
    <ServiceForm key={`${slug}:${entry.version}`} entry={entry} imagesEnabled={serviceImageStorageAvailable()} related={related}
      publishedPlans={plans.plans.map(({ id, title }) => ({ id, title }))} /></section>;
}
