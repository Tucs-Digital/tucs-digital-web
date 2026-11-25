import { notFound } from "next/navigation";
import { readPublishedProject } from "@/lib/cms/public-projects";
import { SectionPage } from "@/components/website/section-page";
import { ProjectArt } from "@/components/website/project-art";
import { ActionLink } from "@/components/website/action-link";
import { ArrowUpRight } from "lucide-react";
import { cache } from "react";

const findProject = cache(readPublishedProject);

export async function generateMetadata({ params }: PageProps<"/proyectos/[slug]">) {
  const project = await findProject((await params).slug);
  return project && project !== "unavailable"
    ? { title: project.title, description: project.summary.slice(0, 160) }
    : { title: "Proyecto", robots: { index: false, follow: false } };
}

export default async function ProjectPage({ params }: PageProps<"/proyectos/[slug]">) {
  const project = await findProject((await params).slug);
  if (!project) notFound();
  if (project === "unavailable") return <SectionPage title="Proyecto no disponible"
    lead="No pudimos cargar el proyecto. Volvé a intentar en unos minutos.">
    <ActionLink href="/proyectos" appearance="text">Volver al archivo</ActionLink>
  </SectionPage>;
  return <SectionPage title={project.title} lead={project.summary}>
    <div className="project-detail">
      {project.category && <p className="project-register-label">{project.category}</p>}
      <ProjectArt project={project} detail />
      <div className="project-actions">
        <ActionLink href="/#brief">Quiero un proyecto similar</ActionLink>
        {project.website && <a className="project-visit" rel="external" href={project.website} data-cta="soft">Visitar sitio <ArrowUpRight aria-hidden="true" size={14} /></a>}
        <ActionLink href="/proyectos" appearance="text">Volver al archivo</ActionLink>
      </div>
    </div>
  </SectionPage>;
}
