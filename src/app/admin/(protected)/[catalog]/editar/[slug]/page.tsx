import { notFound } from "next/navigation";
import { catalogs, isCatalog } from "@/lib/cms/catalogs";
import { readEditor } from "@/lib/cms/read";
import { CatalogForm } from "@/components/admin/catalog-form";

export default async function EditEntry({ params }: PageProps<"/admin/[catalog]/editar/[slug]">) {
  const { catalog, slug } = await params;
  if (!isCatalog(catalog)) notFound();
  const entry = await readEditor(catalog, slug);
  return <section><p className="cms-kicker">{catalogs[catalog].label} · Edición</p>
    <h1>Editar {catalogs[catalog].singular}</h1><p className="cms-intro">Actualizá el contenido, su estado y su posición.</p>
    <CatalogForm key={`${slug}:${entry.version}`} kind={catalog} entry={entry} /></section>;
}
