import { notFound } from "next/navigation";
import { catalogs, isCatalog } from "@/lib/cms/catalogs";
import { readServiceEditor, readProjectEditor, readPlanEditor, planServiceOptions } from "@/lib/cms/read";
import { ServiceForm } from "@/components/admin/catalog-form";
import { ProjectForm } from "@/components/admin/project-form";
import { PlanForm } from "@/components/admin/plan-form";

export default async function EditEntry({ params }: PageProps<"/admin/[catalog]/editar/[slug]">) {
  const { catalog, slug } = await params;
  if (!isCatalog(catalog)) notFound();
  if (catalog === "proyectos") {
    const entry = await readProjectEditor(slug);
    return <section><p className="cms-kicker">Proyectos · Edición</p><h1>Editar proyecto</h1>
      <ProjectForm key={`${slug}:${entry.version}`} entry={entry} /></section>;
  }
  if (catalog === "planes") {
    const [entry, services] = await Promise.all([readPlanEditor(slug), planServiceOptions()]);
    return <section><p className="cms-kicker">Planes · Edición</p><h1>Editar plan</h1>
      <PlanForm key={`${slug}:${entry.version}`} entry={entry} services={services} /></section>;
  }
  const entry = await readServiceEditor(slug);
  return <section><p className="cms-kicker">{catalogs[catalog].label} · Edición</p>
    <h1>Editar {catalogs[catalog].singular}</h1><p className="cms-intro">Actualizá el contenido, su estado y su posición.</p>
    <ServiceForm key={`${slug}:${entry.version}`} entry={entry} /></section>;
}
