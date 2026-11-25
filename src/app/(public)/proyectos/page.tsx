import { SectionPage } from "@/components/website/section-page";
import { ProjectList } from "@/components/website/project-list";
import { readPublishedProjects } from "@/lib/cms/public-projects";

export const metadata = { title: "Proyectos" };

export default async function ProjectsPage() {
  const feed = await readPublishedProjects(false);
  return <SectionPage title="Proyectos" lead="Archivo de proyectos de TUCS Digital.">
    <section aria-labelledby="project-catalog-title">
      <h2 id="project-catalog-title" className="sr-only">Archivo de proyectos</h2>
      <ProjectList feed={feed} />
    </section>
  </SectionPage>;
}
