import type { ProjectFeed } from "@/lib/content/projects";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { ProjectArt } from "./project-art";

export function ProjectList({ feed, featuredOnly = false }: { feed: ProjectFeed; featuredOnly?: boolean }) {
  if (feed.state === "unavailable") return <p className="project-empty">No pudimos cargar los proyectos. Volvé a intentar en unos minutos.</p>;
  if (!feed.projects.length) return <p className="project-empty">{featuredOnly ? "No hay proyectos destacados por ahora." : "Archivo en preparación. Todavía no hay proyectos publicados."}</p>;
  return <ol className="project-list" aria-label={featuredOnly ? "Proyectos destacados" : "Proyectos publicados"}>
    {feed.projects.map((project, i) => <li key={project.slug}>
      <article className="project-entry" id={featuredOnly ? undefined : `ficha-${project.slug}`} data-project-entry={project.slug}>
        <div className="project-entry-copy">
          <p className="project-register-label"><span aria-hidden="true">{String(i + 1).padStart(2, "0")} / </span>{project.category ?? "Archivo TUCS"}</p>
          <h3>{project.title}</h3>
          <p className="project-summary">{project.summary}</p>
          <div className="project-actions">
            <Link className="project-cta" href={`/proyectos/${project.slug}`} aria-label={`Ver proyecto: ${project.title}`} prefetch={false} data-cta="soft">
              Ver proyecto <ArrowUpRight aria-hidden="true" size={16} />
            </Link>
            {project.website && <a className="project-visit" rel="external" href={project.website} data-cta="soft">Visitar sitio <ArrowUpRight aria-hidden="true" size={14} /></a>}
          </div>
        </div>
        <ProjectArt project={project} />
      </article>
    </li>)}
  </ol>;
}
