import { ServiceIndexForm } from "@/components/admin/service-index-form";
import { readServiceIndexEditor } from "@/lib/cms/service-index";

export default async function EditServiceIndex() {
  const entry = await readServiceIndexEditor();
  return <section>
    <header className="cms-catalog-header"><div>
      <p className="cms-kicker">Contenido / Servicios</p><h1>Editar catálogo de servicios</h1>
      <p>Administrá el encabezado y los datos SEO del índice general.</p>
    </div></header>
    <ServiceIndexForm key={entry?.version ?? "initial"} entry={entry} />
  </section>;
}
