import type { ProjectFeed } from "@/lib/content/projects";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { ProjectList } from "../project-list";

export function ProjectIndex({ feed }: { feed: ProjectFeed }) {
  const count = feed.projects.length;
  return <div className="project-catalog work-window" data-project-state={feed.state === "unavailable" ? "unavailable" : count === 0 ? "empty" : count === 1 ? "single" : "multiple"}>
    <div className="project-index-register" aria-hidden="true">
      <div className="project-index-channel"><i /><i /><i /><i /></div>
      <span>{feed.state === "unavailable" ? "—" : String(count).padStart(2, "0")}</span>
      <p>ÍNDICE / SELECCIÓN</p>
      <div className="project-index-rule"><i /></div>
    </div>
    <ProjectList feed={feed} featuredOnly />
    <div className="project-index-exit">
      <Link className="project-archive-link" href="/proyectos" prefetch={false} data-cta="soft">Ver archivo de proyectos <ArrowUpRight aria-hidden="true" size={16} /></Link>
      <div className="project-index-signal" aria-hidden="true">
        <i /><i /><i /><span>SIGUIENTE / TECNOLOGÍAS</span><ArrowDownRight size={17} />
      </div>
    </div>
  </div>;
}
