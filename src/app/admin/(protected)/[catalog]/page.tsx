import Link from "next/link";
import { notFound } from "next/navigation";
import { Card } from "@/components/ui/card";
import { catalogs, isCatalog, statusLabels, validSlug } from "@/lib/cms/catalogs";
import { localCmsEnabled } from "@/lib/firebase/local-cms";
import { listCatalog } from "@/lib/cms/read";

export default async function CatalogPage({ params, searchParams }: PageProps<"/admin/[catalog]">) {
  const { catalog } = await params;
  if (!isCatalog(catalog)) notFound();
  const { despues } = await searchParams;
  if (Array.isArray(despues)) notFound();
  const { items, next } = await listCatalog(catalog, despues);
  const meta = catalogs[catalog];
  const editable = localCmsEnabled();
  return <section>
    <p className="cms-kicker">Catálogo editorial</p>
    <div className="cms-heading"><h1>{meta.label}</h1>{editable &&
      <Link className="cms-primary" href={`${meta.path}/nuevo`}>Nuevo {meta.singular}</Link>}</div>
    <p className="cms-intro">Orden de presentación ascendente. En caso de empate se usa el slug.</p>
    <Card>{items.length ? <ul className="cms-records">{items.map(item => <li key={item.id}>
      <span><strong>{item.title}</strong><small>{item.id}{item.serviceSlug && ` · Servicio: ${item.serviceSlug}`}</small></span>
      <span><span className="cms-badge">{statusLabels[item.status as keyof typeof statusLabels] ?? "Sin clasificar"}</span>
        {item.pending && <small>Cambios sin publicar</small>}</span>
      <span>Orden {item.order}</span>
      {editable && validSlug(item.id) && <Link className="cms-link" href={`${meta.path}/editar/${item.id}`} aria-label={`Editar ${item.title}`}>Editar</Link>}
    </li>)}</ul> : <p>No hay {catalog} en esta página.</p>}
      <nav aria-label="Páginas del catálogo" className="cms-pages">
        {despues && <Link href={meta.path}>Volver al inicio</Link>}
        {next && <Link href={{ pathname: meta.path, query: { despues: next } }}>Siguiente página →</Link>}
      </nav>
    </Card>
  </section>;
}
