"use client";

import Image from "next/image";
import Link, { useLinkStatus } from "next/link";
import { useRef, useState } from "react";
import { ArrowRight, FolderOpen, Plus, Rocket, Search, Tags, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { catalogs, validSlug, type Catalog, type CatalogStatus } from "@/lib/cms/catalogs";
import type { CatalogListing } from "@/lib/cms/read";
import { EditorialStatus } from "./editorial-status";

const definitions = {
  proyectos: { icon: FolderOpen, subtitle: "Organizá tu portfolio y elegí qué proyectos llegan al sitio." },
  servicios: { icon: Rocket, subtitle: "Definí tu oferta, su alcance y cómo se muestra en el sitio." },
  planes: { icon: Tags, subtitle: "Armá paquetes, actualizá precios y vinculalos con tus servicios." },
};
const filters = [[undefined, "Todos"], ["published", "Publicados"], ["draft", "Borradores"], ["archived", "Archivados"]] as const;
const normalize = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").trim().toLowerCase();

function LinkHint() {
  const { pending } = useLinkStatus();
  return <span className="cms-link-hint" data-pending={pending} aria-hidden="true" />;
}

export function CatalogList({ kind, listing, status, cursor, editable }: {
  kind: Catalog; listing: CatalogListing; status?: CatalogStatus; cursor?: string; editable: boolean;
}) {
  const [search, setSearch] = useState("");
  const searchInput = useRef<HTMLInputElement>(null);
  function clearSearch() {
    setSearch("");
    searchInput.current?.focus();
  }
  const term = normalize(search);
  const { items, next } = listing;
  const visible = items.filter(item => [item.title, item.draftTitle, item.id, item.serviceSlug]
    .some(value => value && normalize(value).includes(term)));
  const meta = catalogs[kind];
  const { icon: Icon, subtitle } = definitions[kind];
  const create = `${meta.path}/nuevo` as const;

  return <section className="cms-catalog" aria-labelledby="cms-catalog-title">
    <div className="cms-catalog-header">
      <div><p className="cms-kicker">Contenido</p><h1 id="cms-catalog-title">{meta.label}</h1><p>{subtitle}</p></div>
      {editable && <div className="cms-editor-buttons">
        {kind === "servicios" && <Link className="cms-action-secondary" href="/admin/servicios/catalogo">Editar página del catálogo</Link>}
        <Link href={create} className="cms-action-primary">
        <Plus size={18} aria-hidden="true" />Nuevo {meta.singular}
      </Link></div>}
    </div>
    <Card className="cms-catalog-surface">
      <div className="cms-catalog-tools">
        <nav className="cms-status-tabs" aria-label="Filtrar por estado">
          {filters.map(([value, label]) => <Link key={label} scroll={false} prefetch={false}
            href={{ pathname: meta.path, query: value ? { estado: value } : undefined }}
            aria-current={value === status ? "page" : undefined}>{label}<LinkHint /></Link>)}
        </nav>
        <div className="cms-catalog-search" role="search">
          <Search size={17} aria-hidden="true" />
          <input type="search" ref={searchInput} aria-label="Buscar en esta página" value={search} maxLength={160}
            placeholder="Buscar en esta página" onChange={event => setSearch(event.target.value)} />
          {search && <button type="button" aria-label="Limpiar búsqueda" onClick={clearSearch}><X size={16} aria-hidden="true" /></button>}
        </div>
      </div>
      <p className="cms-catalog-count" role="status">
        {term ? `${visible.length} de ${items.length} en esta página` : `${items.length} ${items.length === 1 ? "ficha en esta página" : "fichas en esta página"}`}
      </p>
      {visible.length > 0 ? <ul className="cms-catalog-list" aria-label={meta.label}>
        {visible.map(item => <li key={item.id} className="cms-catalog-row">
          <div className="cms-catalog-identity">
            <div className="cms-catalog-icon">{item.coverSrc ? <Image src={item.coverSrc} fill sizes="60px" alt="" /> :
              <Icon size={21} aria-hidden="true" />}</div>
            <div><strong>{item.title}</strong><small>/{item.id}{item.serviceSlug && <> · Servicio: {item.serviceSlug}</>}</small>
              {item.draftTitle && <small>En borrador: {item.draftTitle}</small>}</div>
          </div>
          <div className="cms-catalog-state"><EditorialStatus status={item.status} />
            {item.pending && <small>Cambios sin publicar</small>}</div>
          <div className="cms-catalog-order"><small>Orden</small><strong>{Number.isFinite(item.order) ? item.order : "—"}</strong></div>
          {editable && validSlug(item.id) && <Link href={`${meta.path}/editar/${item.id}`} prefetch={false} className="cms-row-link">
            Editar<span className="sr-only"> {item.title}</span><ArrowRight size={17} aria-hidden="true" />
          </Link>}
        </li>)}
      </ul> : <div className="cms-catalog-empty">
        <span className="cms-catalog-icon">{term ? <Search size={23} aria-hidden="true" /> : <Icon size={23} aria-hidden="true" />}</span>
        <h2>{term ? "No encontramos coincidencias" : status || cursor ? "No hay fichas en esta vista" : `Todavía no hay ${kind}`}</h2>
        <p>{term ? "Probá con otra palabra, un slug o el nombre del borrador." :
          status || cursor ? "Volvé al inicio del catálogo para ver todas las fichas." : "Cuando agregues una ficha, vas a poder seguir su estado desde acá."}</p>
        {term ? <button type="button" className="cms-row-link" onClick={clearSearch}>Quitar el texto de búsqueda</button> :
          (status || cursor) ? <Link className="cms-row-link" href={meta.path}>Ver todas las fichas</Link> :
            editable && <Link className="cms-row-link" href={create}>Crear primera ficha<ArrowRight size={17} aria-hidden="true" /></Link>}
      </div>}
      {(cursor || next) && <nav className="cms-catalog-pagination" aria-label="Páginas del catálogo">
        {cursor && <Link href={{ pathname: meta.path, query: status ? { estado: status } : undefined }}>Primera página</Link>}
        {next && <Link href={{ pathname: meta.path, query: { estado: status, despues: next } }}>Siguiente página <ArrowRight size={17} aria-hidden="true" /></Link>}
      </nav>}
    </Card>
  </section>;
}
