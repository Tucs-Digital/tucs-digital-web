import Image from "next/image";
import Link from "next/link";
import { Archive, ArrowRight, Check, CircleCheck, FolderOpen, Layers, PencilLine, Plus, Rocket, Tags } from "lucide-react";
import { Card } from "@/components/ui/card";
import { catalogs } from "@/lib/cms/catalogs";
import type { DashboardOverview, StatusCounts } from "@/lib/cms/overview";

const catalogIcons = { proyectos: FolderOpen, servicios: Rocket, planes: Tags } as const;
const states = [
  { key: "published", label: "Publicadas", projectLabel: "Publicados", icon: Check },
  { key: "draft", label: "Borradores", projectLabel: "Borradores", icon: PencilLine },
  { key: "archived", label: "Archivadas", projectLabel: "Archivados", icon: Archive },
] as const;
const numbers = new Intl.NumberFormat("es-AR");
const format = (value: number | undefined) => value === undefined ? "—" : numbers.format(value);

function overall(summary: DashboardOverview["summary"]): StatusCounts | null {
  const total = { published: 0, draft: 0, archived: 0, total: 0 };
  for (const { counts } of summary) {
    if (!counts) return null;
    for (const key of ["published", "draft", "archived", "total"] as const) total[key] += counts[key];
  }
  return total;
}

function Distribution({ counts }: { counts: StatusCounts | null }) {
  if (!counts) return <p className="cms-dash-empty">No se pudo cargar la distribución completa.</p>;
  const published = counts.total ? 100 * counts.published / counts.total : 0;
  const draftEnd = counts.total ? 100 * (counts.published + counts.draft) / counts.total : 0;
  const ring = counts.total ? `conic-gradient(var(--cms-chart-published) ${published}%, var(--cms-chart-draft) ${published}% ${draftEnd}%, var(--cms-chart-archived) ${draftEnd}%)` : undefined;
  return <div className="cms-distribution">
    <div className="cms-distribution-ring" style={{ backgroundImage: ring }} aria-hidden="true">
      <div><strong>{format(counts.total)}</strong><span>Fichas</span></div>
    </div>
    <ul className="cms-distribution-legend">
      {states.map(({ key, label }) => <li key={key} data-status={key}>
        <span>{label}</span><strong>{format(counts[key])}</strong>
      </li>)}
    </ul>
  </div>;
}

function Highlights({ projects, editable }: { projects: DashboardOverview["highlights"]; editable: boolean }) {
  return <Card className="cms-dash-card" role="region" aria-labelledby="cms-highlights">
    <div className="cms-dash-card-heading">
      <h2 id="cms-highlights">Proyectos destacados</h2>
      <Link className="cms-dash-link" href={catalogs.proyectos.path}>Ver todos<ArrowRight size={16} aria-hidden="true" /></Link>
    </div>
    {projects?.length ? <ul className="cms-highlights">
      {projects.map(project => <li key={project.slug} className="cms-highlight">
        <div className="cms-highlight-cover">
          {project.cover ? <Image src={project.cover.src} alt={project.cover.alt} fill sizes="(max-width: 36rem) 96px, 230px" /> :
            <FolderOpen aria-hidden="true" size={25} />}
          <span className="cms-highlight-status">Publicado</span>
        </div>
        <div className="cms-highlight-meta">
          <strong>{editable ?
            <Link href={`/proyectos/${project.slug}`} prefetch={false}>{project.title}</Link> : project.title}</strong>
          {editable && <ArrowRight size={15} aria-hidden="true" />}
          {project.category && <small>{project.category}</small>}
        </div>
      </li>)}
    </ul> : <p className="cms-dash-empty">{projects ? "Aún no hay proyectos destacados publicados." : "No se pudieron cargar los proyectos destacados."}</p>}
  </Card>;
}

const newActions = [
  { title: "Nuevo proyecto", path: "/admin/proyectos/nuevo", icon: Plus },
  { title: "Nuevo servicio", path: "/admin/servicios/nuevo", icon: Rocket },
  { title: "Nuevo plan", path: "/admin/planes/nuevo", icon: Tags },
] as const;
const readActions = [
  { title: "Ver proyectos", path: "/admin/proyectos", icon: FolderOpen },
  { title: "Ver servicios", path: "/admin/servicios", icon: Rocket },
] as const;

export function EditorialDashboard({ overview, editable }: { overview: DashboardOverview; editable: boolean }) {
  const { summary, highlights } = overview;
  const totals = overall(summary);
  const projects = summary.find(row => row.kind === "proyectos")?.counts;
  const maxCount = Math.max(1, ...summary.map(row => row.counts?.total ?? 0));
  return <section className="cms-dashboard" aria-labelledby="cms-title">
    <div className="cms-dashboard-heading">
      <h1 id="cms-title">Dashboard</h1>
      <p>Gestioná el contenido de TUCS Digital y seguí el estado de tus publicaciones.</p>
    </div>

    <dl className="cms-dashboard-kpis" aria-label="Resumen editorial">
      {summary.map(({ kind, counts }) => {
        const Icon = catalogIcons[kind];
        return <Card key={kind} className="cms-dashboard-stat" data-catalog={kind}>
          <dt><span className="cms-stat-icon"><Icon size={23} aria-hidden="true" /></span>{catalogs[kind].label}</dt>
          <dd><strong>{format(counts?.total)}</strong>
            <span>{counts ? `${format(counts.published)} en estado publicado` : "Recuento no disponible"}</span></dd>
        </Card>;
      })}
      <Card className="cms-dashboard-stat" data-catalog="published">
        <dt><span className="cms-stat-icon"><CircleCheck size={23} aria-hidden="true" /></span>Publicaciones</dt>
        <dd><strong>{format(totals?.published)}</strong>
          <span>{totals ? "En los catálogos visibles" : "Recuento incompleto"}</span></dd>
      </Card>
    </dl>

    <div className="cms-dashboard-insights">
      <Card className="cms-dash-card" role="region" aria-labelledby="cms-publication">
        <div className="cms-dash-card-heading"><h2 id="cms-publication">Publicaciones por catálogo</h2></div>
        <ul className="cms-catalog-overview">
          {summary.map(({ kind, counts }) => <li key={kind}>
            <div><strong>{catalogs[kind].label}</strong>
              <span>{counts ? `${format(counts.published)} de ${format(counts.total)} en estado publicado` : "No disponible"}</span></div>
            <div className="cms-catalog-track" aria-hidden="true">
              {counts && <span className="cms-catalog-total" style={{ width: `${100 * counts.total / maxCount}%` }}>
                <span style={{ width: `${counts.total ? 100 * counts.published / counts.total : 0}%` }} />
              </span>}
            </div>
          </li>)}
        </ul>
      </Card>

      <Card className="cms-dash-card" role="region" aria-labelledby="cms-distribution">
        <div className="cms-dash-card-heading"><h2 id="cms-distribution">Estados editoriales</h2></div>
        <Distribution counts={totals} />
      </Card>

      <Card className="cms-dash-card" role="region" aria-labelledby="cms-project-states">
        <div className="cms-dash-card-heading"><h2 id="cms-project-states">Estado de proyectos</h2></div>
        {projects ? <ul className="cms-project-states">
          {states.map(({ key, projectLabel, icon: Icon }) => <li key={key} data-status={key}>
            <span className="cms-state-icon"><Icon size={16} aria-hidden="true" /></span>
            <span>{projectLabel}</span><strong>{format(projects[key])}</strong>
          </li>)}
        </ul> : <p className="cms-dash-empty">No se pudieron cargar los estados.</p>}
      </Card>
    </div>

    <div className="cms-dashboard-lower">
      <Highlights projects={highlights} editable={editable} />
      <Card className="cms-dash-card" role="region" aria-labelledby="cms-shortcuts">
        <div className="cms-dash-card-heading"><h2 id="cms-shortcuts">Accesos rápidos</h2></div>
        <ul className="cms-shortcuts">
          {(editable ? newActions : readActions).map(({ title, path, icon: Icon }) => <li key={path}>
            <Link href={path}><span className="cms-state-icon"><Icon size={21} aria-hidden="true" /></span>{title}</Link>
          </li>)}
        </ul>
        <div className="cms-dashboard-note">
          <Layers size={16} aria-hidden="true" />
          {editable ? <p>Los cambios de un borrador no aparecen en el sitio hasta que lo publiques.</p> :
            <p>El panel está en modo solo lectura. No se pueden guardar ni publicar cambios.</p>}
        </div>
      </Card>
    </div>
  </section>;
}
