import Image from "next/image";
import type { PublishedProject } from "@/lib/content/projects";

export function ProjectArt({ project, detail = false }: { project: PublishedProject; detail?: boolean }) {
  if (!project.cover) return null;
  return <figure className="project-art">
    <div className="project-art-mask">
      <div className="project-art-depth">
        <Image src={project.cover.src} alt={project.cover.alt} width={1440} height={900} unoptimized
          loading={detail ? "eager" : "lazy"} />
      </div>
    </div>
    <i className="project-art-edge" aria-hidden="true" />
  </figure>;
}
