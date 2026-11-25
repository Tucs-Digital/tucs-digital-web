import { notFound } from "next/navigation";
import { CatalogList } from "@/components/admin/catalog-list";
import { isCatalog, isCatalogStatus } from "@/lib/cms/catalogs";
import { editorialEnabled } from "@/lib/cms/editorial";
import { listCatalog } from "@/lib/cms/read";

export default async function CatalogPage({ params, searchParams }: PageProps<"/admin/[catalog]">) {
  const { catalog } = await params;
  if (!isCatalog(catalog)) notFound();
  const { despues, estado } = await searchParams;
  if (Array.isArray(despues) || (estado !== undefined && !isCatalogStatus(estado))) notFound();
  const editable = editorialEnabled();
  const listing = await listCatalog(catalog, { cursor: despues, status: estado });
  return <CatalogList key={`${catalog}:${estado ?? ""}:${despues ?? ""}`} kind={catalog} listing={listing}
    status={estado} cursor={despues} editable={editable} />;
}
