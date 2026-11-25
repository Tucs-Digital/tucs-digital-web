import { Card } from "@/components/ui/card";
import Link from "next/link";
import { Layers, BriefcaseBusiness, PencilLine, CircleCheck } from "lucide-react";
import { adminReadStore } from "@/lib/cms/read";
import { countByStatus } from "@/lib/cms/overview";
import { catalogs, statusLabels } from "@/lib/cms/catalogs";
import { localCmsEnabled } from "@/lib/firebase/local-cms";

async function getCounts() {
  const db = await adminReadStore();
  try {
    const [proyectos, servicios] = await Promise.all([countByStatus(db, "projects"), countByStatus(db, "services")]);
    return { proyectos, servicios };
  } catch {
    return null;
  }
}

export default async function Dashboard() {
  const counts = await getCounts();
  return (
    <section aria-labelledby="cms-title">
      <p className="cms-kicker">Dashboard · Resumen editorial</p><h1 id="cms-title">Panel de contenido</h1>
      <p className="cms-intro">Consultá el estado de tus publicaciones y continuá la edición en cada catálogo.</p>
      {counts ? (
        <><dl className="cms-grid cms-stats">
          {([
            ["Proyectos", counts.proyectos.total, Layers], ["Servicios", counts.servicios.total, BriefcaseBusiness],
            ["En borrador", counts.proyectos.draft + counts.servicios.draft, PencilLine],
            ["Publicados", counts.proyectos.published + counts.servicios.published, CircleCheck],
          ] as const).map(([label, n, Icon]) => <Card key={label}><dt><Icon aria-hidden="true" size={19} />{label}</dt><dd>{n}</dd></Card>)}
        </dl>
        <h2>Catálogos</h2><div className="cms-grid">
          {(["proyectos", "servicios"] as const).map(kind => <Card key={kind}>
            <h3>{catalogs[kind].label}</h3>
            {counts[kind].total === 0 ? <p className="cms-note">Todavía no hay {kind} en este entorno.</p> :
              <ul className="cms-states">{(["published", "draft", "archived"] as const).map(status =>
                <li key={status}><span>{statusLabels[status]}</span><b>{counts[kind][status]}</b></li>)}</ul>}
            <Link className="cms-link" href={catalogs[kind].path}>Gestionar {kind} →</Link>
          </Card>)}
          {localCmsEnabled() && <Card><h3>Planes</h3><p className="cms-note">Precios y alcance vinculados a Servicios.</p>
            <Link className="cms-link" href={catalogs.planes.path}>Gestionar planes →</Link></Card>}
        </div></>
      ) : <p role="status">No se pudieron consultar los recuentos. Recargá el panel para volver a intentar.</p>}
    </section>
  );
}
