"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { statusLabels } from "@/lib/cms/catalogs";
import { planChange, type PlanContent } from "@/lib/cms/schema";
import { minorToInput, parsePriceInput } from "@/lib/content/prices";

type Entry = {
  slug: string; version: string; fields: PlanContent; canPublish: boolean;
  status: keyof typeof statusLabels; publishedTitle: string | null;
};

export function PlanForm({ entry, services }: { entry?: Entry; services: { slug: string; title: string }[] }) {
  const plan = entry?.fields;
  const router = useRouter();
  const [mode, setMode] = useState(plan?.priceMode ?? "quote");
  const [slug, setSlug] = useState(entry?.slug ?? "");
  const [customSlug, setCustomSlug] = useState(!!entry);
  const [serviceSlug, setServiceSlug] = useState(plan?.serviceSlug ?? "");
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState("");
  const validService = services.some(service => service.slug === serviceSlug);

  async function change(action: "save" | "publish" | "archive", fields?: unknown) {
    if (busy) return;
    setError("");
    const common = { slug, version: entry?.version ?? null, action };
    const parsed = planChange.safeParse(action === "save" ? { ...common, fields } : common);
    if (!parsed.success) { setError(parsed.error.issues[0].message); return; }
    setBusy(true);
    try {
      const res = await fetch("/api/admin/catalog/planes", { method: "POST", credentials: "same-origin",
        headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      if (!res.ok) {
        const result = await res.json();
        setError(res.status === 401 ? "La sesión venció. Volvé a iniciar sesión antes de guardar." : result.error || "No se pudo guardar.");
        setBusy(false); return;
      }
      if (!entry) router.replace(`/admin/planes/editar/${slug}`);
      else router.refresh();
    } catch { setError("No se pudo confirmar el cambio. Revisá la conexión y el catálogo."); setBusy(false); }
  }

  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const parseLines = (key: string) => String(form.get(key) ?? "").split(/\r?\n/).map(line => line.trim()).filter(Boolean);
    const currency = mode === "quote" ? null : String(form.get("currency")).trim().toUpperCase();
    const amountMinor = currency === null ? null : parsePriceInput(String(form.get("amount")), currency);
    if (mode !== "quote" && amountMinor === null) {
      setError("Ingresá un importe sin separador de miles y con los decimales válidos para la moneda."); return;
    }
    void change("save", {
      title: form.get("title"), serviceSlug, summary: form.get("summary"), sortOrder: Number(form.get("sortOrder")),
      inclusions: parseLines("inclusions"), exclusions: parseLines("exclusions"), featured: form.has("featured"),
      priceMode: mode, currency, amountMinor,
    });
  }

  return <form onSubmit={save} onChange={() => setDirty(true)} method="post" className="cms-card cms-editor" aria-busy={busy}>
    <p className="cms-note" role="status">Estado: <strong>{entry ? statusLabels[entry.status] : "Nuevo borrador"}</strong>
      {entry?.publishedTitle && <> · Versión pública: <strong>{entry.publishedTitle}</strong>{entry.canPublish && <> · Cambios sin publicar</>}</>}
    </p>
    {!services.length && <p className="cms-notice">Para publicar un plan, primero publicá un <Link href="/admin/servicios">servicio</Link>.</p>}
    <fieldset disabled={busy}><legend>Ficha del plan</legend>
      <label>Nombre del plan<Input name="title" required maxLength={100} defaultValue={plan?.title}
        onChange={e => { if (!customSlug) setSlug(e.target.value.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
          .toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 100).replace(/^-|-$/g, "")); }} /></label>
      <div className="cms-fields">
        <label>Slug <small>{entry ? "Identificador permanente" : "Se sugiere a partir del nombre"}</small>
          <Input value={slug} onChange={e => { setSlug(e.target.value); setCustomSlug(true); }} readOnly={!!entry}
            required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={100} /></label>
        <label>Servicio vinculado<select className="cms-input" value={serviceSlug} required onChange={e => setServiceSlug(e.target.value)}>
          <option value="">Elegí un servicio publicado</option>
          {plan && !services.some(service => service.slug === plan.serviceSlug) &&
            <option value={plan.serviceSlug}>{plan.serviceSlug} · No publicado</option>}
          {services.map(service => <option key={service.slug} value={service.slug}>{service.title} · {service.slug}</option>)}
        </select></label>
      </div>
      <label>Alcance del plan<textarea className="cms-input" name="summary" rows={3} required maxLength={2000} defaultValue={plan?.summary} /></label>
      <div className="cms-fields">
        <label>Qué incluye <small>Hasta ocho, uno por línea</small>
          <textarea className="cms-input" name="inclusions" maxLength={1455} rows={4} defaultValue={plan?.inclusions.join("\n")} /></label>
        <label>Qué no incluye <small>Hasta ocho, uno por línea</small>
          <textarea className="cms-input" name="exclusions" maxLength={1455} rows={4} defaultValue={plan?.exclusions.join("\n")} /></label>
        <label>Modalidad de precio<select name="priceMode" className="cms-input" value={mode} onChange={e => setMode(e.target.value as typeof mode)}>
          <option value="quote">A cotizar</option><option value="fixed">Precio fijo</option><option value="from">Desde</option>
        </select></label>
        <label>Orden de presentación<Input name="sortOrder" type="number" min={0} step={1} required defaultValue={plan?.sortOrder ?? 0} /></label>
        {mode !== "quote" && <>
          <label>Importe <small>En unidades de la moneda, sin separar los miles</small>
            <Input name="amount" inputMode="decimal" maxLength={22} required
              defaultValue={plan && plan.priceMode !== "quote" ? minorToInput(plan.amountMinor, plan.currency) : ""} /></label>
          <label>Moneda (ISO)<Input name="currency" required pattern="[A-Za-z]{3}" maxLength={3} placeholder="ARS" defaultValue={plan?.currency ?? ""} /></label>
        </>}
      </div>
      <label className="cms-check"><input type="checkbox" name="featured" defaultChecked={plan?.featured ?? false} /> Mostrar también en la home</label>
      <p className="cms-note">La home muestra hasta tres destacados según su orden. La ficha del servicio muestra todos sus planes publicados.</p>
      {serviceSlug && !validService && <p className="cms-note">El plan no será visible mientras su servicio esté sin publicar.</p>}
    </fieldset>
    <p className="cms-note">Guardar borrador no cambia la web. Publicar sólo actualiza el emulador local.</p>
    <p className="cms-error" role="alert">{error}</p>
    <div className="cms-actions">
      <button className="cms-primary" disabled={busy || (!entry && !services.length) || (!!entry && !dirty)}>Guardar borrador</button>
      {entry?.canPublish && <button type="button" className="cms-link" disabled={busy || dirty || !validService}
        onClick={() => void change("publish")}>{entry.status === "published" ? "Republicar" : "Publicar"}</button>}
      {entry && entry.status !== "archived" && !confirm && <button type="button" className="cms-link" disabled={busy || dirty}
        onClick={() => setConfirm(true)}>Archivar</button>}
      <Link href="/admin/planes">Volver al catálogo</Link>
    </div>
    {confirm && <div className="cms-notice">
      <p>Se retira el plan de la home y de la ficha del servicio. No se archiva el servicio.</p>
      <button type="button" className="cms-link" disabled={busy || dirty} onClick={() => void change("archive")}>Confirmar archivo</button>
      {" · "}<button type="button" className="cms-link" disabled={busy} onClick={() => setConfirm(false)}>Cancelar</button>
    </div>}
  </form>;
}
