"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { catalogs, statusLabels, type Catalog } from "@/lib/cms/catalogs";
import { changeSchema, type Fields } from "@/lib/cms/schema";

export type Entry = { slug: string; version: string; fields: Fields };
export function CatalogForm({ kind, entry }: { kind: Catalog; entry?: Entry }) {
  const router = useRouter();
  const meta = catalogs[kind], fields = entry?.fields;
  const service = fields && "name" in fields ? fields : undefined;
  const project = fields && "title" in fields ? fields : undefined;
  const [mode, setMode] = useState(service?.priceMode ?? "quote");
  const [slug, setSlug] = useState(entry?.slug ?? "");
  const [customSlug, setCustomSlug] = useState(!!entry);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setError("");
    const form = new FormData(e.currentTarget);
    const numeric = (key: string) => form.get(key) === "" ? null : Number(form.get(key));
    const common = { summary: form.get("summary"), status: form.get("status"), sortOrder: numeric("sortOrder") };
    const data = kind === "proyectos" ? { ...common, title: form.get("title"), featured: form.has("featured") }
      : { ...common, name: form.get("name"), priceMode: mode,
        currency: mode === "quote" ? null : String(form.get("currency")).trim().toUpperCase(),
        amountMinor: mode === "quote" ? null : numeric("amountMinor") };
    const parsed = changeSchema(kind).safeParse({ slug, version: entry?.version ?? null, fields: data });
    if (!parsed.success) { setError(parsed.error.issues[0].message); return; }
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/catalog/${kind}`, { method: "POST", credentials: "same-origin",
        headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      if (!res.ok) {
        const result = await res.json();
        setError(res.status === 401 ? "La sesión venció. Volvé a iniciar sesión antes de guardar." : result.error || "No se pudo guardar.");
        setBusy(false); return;
      }
      router.replace(`${meta.path}?guardado=${encodeURIComponent(slug)}`);
      router.refresh();
    } catch { setError("No se pudo confirmar el guardado. Revisá la conexión y el catálogo."); setBusy(false); }
  }
  return <form onSubmit={save} method="post" className="cms-card cms-editor" aria-busy={busy}>
    <fieldset disabled={busy}><legend>Ficha editorial</legend>
      <label>{kind === "proyectos" ? "Título del proyecto" : "Nombre del servicio"}
        <Input name={meta.titleKey} required maxLength={160} defaultValue={project?.title ?? service?.name}
          onChange={e => { if (!customSlug) setSlug(e.target.value.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
            .toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 100).replace(/^-|-$/g, "")); }} />
      </label>
      <label>Slug <small>{entry ? "Identificador permanente" : "Se sugiere a partir del nombre"}</small>
        <Input value={slug} onChange={e => { setSlug(e.target.value); setCustomSlug(true); }}
          readOnly={!!entry} required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={100} />
      </label>
      <label>Resumen<textarea className="cms-input" name="summary" required maxLength={2000} rows={4} defaultValue={fields?.summary} /></label>
      <div className="cms-fields">
        <label>Estado<select className="cms-input" name="status" defaultValue={fields?.status ?? "draft"}>
          {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select></label>
        <label>Orden de presentación<Input type="number" name="sortOrder" required min={0} step={1} defaultValue={fields?.sortOrder ?? 0} /></label>
      </div>
      <p className="cms-note">Los números menores aparecen primero. Publicar aquí cambia sólo el contenido del emulador.</p>
      {kind === "proyectos" ? <label className="cms-check"><input type="checkbox" name="featured" defaultChecked={project?.featured} /> Proyecto destacado</label> : <>
        <label>Modalidad de precio<select className="cms-input" name="priceMode" value={mode} onChange={e => setMode(e.target.value as typeof mode)}>
          <option value="quote">A cotizar</option><option value="fixed">Precio fijo</option><option value="from">Desde</option>
        </select></label>
        {mode !== "quote" && <div className="cms-fields">
          <label>Importe en unidades menores<Input type="number" name="amountMinor" min={0} step={1} required defaultValue={service?.amountMinor ?? ""} />
            <small>Por ejemplo, en ARS se ingresa el total en centavos.</small></label>
          <label>Moneda (ISO)<Input name="currency" required pattern="[A-Za-z]{3}" maxLength={3} placeholder="ARS" defaultValue={service?.currency ?? ""} /></label>
        </div>}
      </>}
    </fieldset>
    <p role="alert" className="cms-error">{error}</p>
    <div className="cms-actions"><button className="cms-primary" disabled={busy}>{busy ? "Guardando…" : "Guardar ficha"}</button>
      <Link href={meta.path}>Volver al catálogo</Link></div>
  </form>;
}
