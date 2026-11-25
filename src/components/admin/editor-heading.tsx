import { catalogs, type Catalog } from "@/lib/cms/catalogs";

export function EditorHeading({ kind, editing }: { kind: Catalog; editing?: boolean }) {
  const meta = catalogs[kind];
  return <div className="cms-catalog-header cms-editor-heading">
    <div>
      <p className="cms-kicker">Contenido / {meta.label}</p>
      <h1>{editing ? "Editar" : "Nuevo"} {meta.singular}</h1>
      <p>{editing ? "Revisá y guardá los cambios cuando estén listos." : "Empezá con un borrador. Podés publicarlo cuando lo hayas revisado."}</p>
    </div>
  </div>;
}
