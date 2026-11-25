"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { statusLabels } from "@/lib/cms/catalogs";
import { serviceChange, serviceIcons, type ServiceContent } from "@/lib/cms/schema";
import { serviceDefaults } from "@/lib/content/service-defaults";

type Entry = {
  slug: string; version: string; fields: ServiceContent; canPublish: boolean;
  status: keyof typeof statusLabels; publishedTitle: string | null;
};

export function ServiceForm({ entry }: { entry?: Entry }) {
  const router = useRouter();
  const service = entry?.fields;
  const [mode, setMode] = useState(service?.priceMode ?? "quote");
  const [slug, setSlug] = useState(entry?.slug ?? "");
  const [customSlug, setCustomSlug] = useState(!!entry);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState("");
  const [faq, setFaq] = useState(service?.faq ?? []);
  const changeFaq = (next: typeof faq) => { setFaq(next); setDirty(true); };

  async function change(action: "save" | "publish" | "archive", fields?: unknown) {
    if (busy) return;
    setError("");
    const common = { slug, version: entry?.version ?? null, action };
    const parsed = serviceChange.safeParse(action === "save" ? { ...common, fields } : common);
    if (!parsed.success) { setError(parsed.error.issues[0].message); return; }
    setBusy(true);
    try {
      const res = await fetch("/api/admin/catalog/servicios", { method: "POST", credentials: "same-origin",
        headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      if (!res.ok) {
        const result = await res.json();
        setError(res.status === 401 ? "La sesión venció. Volvé a iniciar sesión antes de guardar." : result.error || "No se pudo guardar.");
        setBusy(false); return;
      }
      if (!entry) router.replace(`/admin/servicios/editar/${slug}`);
      else router.refresh();
    } catch { setError("No se pudo confirmar el guardado. Revisá la conexión y el catálogo."); setBusy(false); }
  }
  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const numeric = (key: string) => form.get(key) === "" ? null : Number(form.get(key));
    const longDescription = String(form.get("longDescription") ?? "").trim();
    const features = String(form.get("features") ?? "").split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    const icon = form.get("icon");
    const audience = String(form.get("audience") ?? "").trim();
    const scope = String(form.get("scope") ?? "").trim();
    const exclusions = String(form.get("exclusions") ?? "").split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    void change("save", {
      name: form.get("name"), summary: form.get("summary"), sortOrder: numeric("sortOrder"), featured: form.has("featured"),
      ...(icon ? { icon } : {}), ...(longDescription ? { longDescription } : {}), ...(features.length ? { features } : {}),
      ...(audience ? { audience } : {}), ...(scope ? { scope } : {}), ...(exclusions.length ? { exclusions } : {}),
      ...(faq.length ? { faq } : {}), briefArea: form.get("briefArea") || null,
      priceMode: mode, currency: mode === "quote" ? null : String(form.get("currency")).trim().toUpperCase(),
      amountMinor: mode === "quote" ? null : numeric("amountMinor"),
    });
  }
  return <form onSubmit={save} onChange={() => setDirty(true)} method="post" className="cms-card cms-editor" aria-busy={busy}>
    <p className="cms-note" role="status">Estado: <strong>{entry ? statusLabels[entry.status] : "Nuevo borrador"}</strong>
      {entry?.publishedTitle && <> · Versión pública: <strong>{entry.publishedTitle}</strong>{entry.canPublish && <> · Cambios sin publicar</>}</>}
    </p>
    <fieldset disabled={busy}><legend>Ficha editorial</legend>
      <label>Nombre del servicio
        <Input name="name" required maxLength={160} defaultValue={service?.name}
          onChange={e => { if (!customSlug) setSlug(e.target.value.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
            .toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 100).replace(/^-|-$/g, "")); }} />
      </label>
      <label>Slug <small>{entry ? "Identificador permanente" : "Se sugiere a partir del nombre"}</small>
        <Input value={slug} onChange={e => { setSlug(e.target.value); setCustomSlug(true); }}
          readOnly={!!entry} required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={100} />
      </label>
      <label>Resumen<textarea className="cms-input" name="summary" required maxLength={2000} rows={3} defaultValue={service?.summary} /></label>
      <label>Descripción ampliada <small>Opcional · para la ficha de servicio</small>
        <textarea className="cms-input" name="longDescription" maxLength={4000} rows={4} defaultValue={service?.longDescription} /></label>
      <label>Beneficios <small>Hasta ocho, uno por línea</small>
        <textarea className="cms-input" name="features" maxLength={1455} rows={3} defaultValue={service?.features?.join("\n")} /></label>
      <div className="cms-fields">
        <label>Para quién es<textarea className="cms-input" name="audience" maxLength={500} rows={2} defaultValue={service?.audience} /></label>
        <label>Alcance del servicio<textarea className="cms-input" name="scope" maxLength={1600} rows={3} defaultValue={service?.scope} /></label>
        <label>Qué queda fuera <small>Hasta ocho, uno por línea</small>
          <textarea className="cms-input" name="exclusions" maxLength={1455} rows={3} defaultValue={service?.exclusions?.join("\n")} /></label>
        <label>Área del brief <small>Opcional · no cambia las opciones del formulario</small>
          <select className="cms-input" name="briefArea" defaultValue={service?.briefArea === null ? ""
            : service?.briefArea ?? serviceDefaults.find(item => item.id === entry?.slug)?.id ?? ""}>
            <option value="">Sin preselección</option>
            {serviceDefaults.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select></label>
      </div>
      <fieldset><legend>Preguntas frecuentes de este servicio</legend>
        {faq.map((item, i) => <div className="cms-fields" key={i}>
          <label>Pregunta {i + 1}<Input required maxLength={150} value={item.question}
            onChange={e => changeFaq(faq.map((row, j) => j === i ? { ...row, question: e.target.value } : row))} /></label>
          <label>Respuesta {i + 1}<textarea className="cms-input" required maxLength={750} rows={3} value={item.answer}
            onChange={e => changeFaq(faq.map((row, j) => j === i ? { ...row, answer: e.target.value } : row))} /></label>
          <button className="cms-link" type="button" onClick={() => changeFaq(faq.filter((_, j) => j !== i))}>Quitar pregunta {i + 1}</button>
        </div>)}
        <button className="cms-link" type="button" disabled={faq.length >= 6} onClick={() => changeFaq([...faq, { question: "", answer: "" }])}>Agregar pregunta</button>
      </fieldset>
      <div className="cms-fields">
        <label>Icono<select name="icon" className="cms-input" defaultValue={service?.icon ?? ""}>
          <option value="">Automático</option>{Object.entries(serviceIcons).map(([id, title]) => <option key={id} value={id}>{title}</option>)}
        </select></label>
        <label>Orden de presentación<Input type="number" name="sortOrder" required min={0} step={1} defaultValue={service?.sortOrder ?? 0} /></label>
      </div>
      <label className="cms-check"><input type="checkbox" name="featured" defaultChecked={service?.featured ?? true} /> Mostrar también en la home</label>
      <p className="cms-note">El precio directo sólo se muestra si el servicio no tiene planes publicados. Gestioná los paquetes en <Link href="/admin/planes">Planes</Link>.</p>
        <label>Modalidad de precio<select className="cms-input" name="priceMode" value={mode} onChange={e => setMode(e.target.value as typeof mode)}>
          <option value="quote">A cotizar</option><option value="fixed">Precio fijo</option><option value="from">Desde</option>
        </select></label>
        {mode !== "quote" && <div className="cms-fields">
          <label>Importe en unidades menores<Input type="number" name="amountMinor" min={0} step={1} required defaultValue={service?.amountMinor ?? ""} />
            <small>Por ejemplo, en ARS se ingresa el total en centavos.</small></label>
          <label>Moneda (ISO)<Input name="currency" required pattern="[A-Za-z]{3}" maxLength={3} placeholder="ARS" defaultValue={service?.currency ?? ""} /></label>
        </div>}
    </fieldset>
    <p className="cms-note">Guardar borrador no cambia la web. Publicar sólo actualiza el emulador local.</p>
    <p role="alert" className="cms-error">{error}</p>
    <div className="cms-actions">
      <button className="cms-primary" disabled={busy || (!!entry && !dirty)}>Guardar borrador</button>
      {entry?.canPublish && <button type="button" className="cms-link" disabled={busy || dirty}
        onClick={() => void change("publish")}>{entry.status === "published" ? "Republicar" : "Publicar"}</button>}
      {entry && entry.status !== "archived" && !confirm && <button type="button" className="cms-link" disabled={busy || dirty}
        onClick={() => setConfirm(true)}>Archivar</button>}
      <Link href="/admin/servicios">Volver al catálogo</Link>
    </div>
    {confirm && <div className="cms-notice">
      <p>El servicio y sus planes dejarán de mostrarse. Si volvés a publicar el servicio, sus planes aún publicados volverán a mostrarse.</p>
      <button type="button" className="cms-link" disabled={busy || dirty} onClick={() => void change("archive")}>Confirmar archivo</button>
      {" · "}<button type="button" className="cms-link" disabled={busy} onClick={() => setConfirm(false)}>Cancelar</button>
    </div>}
  </form>;
}
