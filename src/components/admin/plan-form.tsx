"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { planChange, type PlanContent } from "@/lib/cms/schema";
import { EditorFrame, EditorSection, EditorSlug } from "./editor-frame";
import { PriceFields, usePriceFields } from "./price-fields";
import { useCatalogEditor, type EditorEntry } from "./use-catalog-editor";

export function PlanForm({ entry, services }: { entry?: EditorEntry<PlanContent>; services: { slug: string; title: string }[] }) {
  const plan = entry?.fields;
  const editor = useCatalogEditor({ kind: "planes", entry, schema: planChange,
    initialTitle: plan?.title, initialSummary: plan?.summary });
  const price = usePriceFields(plan, "major");
  const [serviceSlug, setServiceSlug] = useState(plan?.serviceSlug ?? "");
  const selectedService = services.find(service => service.slug === serviceSlug);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const parseLines = (key: string) => String(form.get(key) ?? "").split(/\r?\n/).map(line => line.trim()).filter(Boolean);
    if (price.mode !== "quote" && price.value.amountMinor === null) {
      editor.setError("Ingresá un importe sin separador de miles y con los decimales válidos para la moneda."); return;
    }
    void editor.change("save", {
      title: editor.title, serviceSlug, summary: editor.summary, sortOrder: Number(form.get("sortOrder")),
      inclusions: parseLines("inclusions"), exclusions: parseLines("exclusions"), featured: form.has("featured"),
      ...price.value,
    });
  }

  return <EditorFrame editor={editor} onSave={save} saveBlocked={!entry && !services.length} publishBlocked={!selectedService}
    archiveNote="Se retira el plan de la home y de la ficha del servicio. No se archiva el servicio."
    previewDetail={<><p className="cms-preview-detail">{price.preview}</p>
      {selectedService && <p className="cms-editor-side-note">Servicio: {selectedService.title}</p>}</>}>
    <EditorSection title="Presentación" hint="Describí el resultado que entrega este plan.">
      <label>Nombre del plan<Input name="title" required maxLength={100} value={editor.title}
        onChange={event => editor.editTitle(event.target.value)} /></label>
      <label>Alcance del plan<textarea className="cms-input" name="summary" rows={3} required maxLength={2000}
        value={editor.summary} onChange={event => editor.setSummary(event.target.value)} /></label>
      <div className="cms-fields">
        <EditorSlug editor={editor} />
        <label>Servicio vinculado<select className="cms-input" value={serviceSlug} required onChange={event => setServiceSlug(event.target.value)}>
          <option value="">Elegí un servicio publicado</option>
          {plan && !services.some(service => service.slug === plan.serviceSlug) &&
            <option value={plan.serviceSlug}>{plan.serviceSlug} · No publicado</option>}
          {services.map(service => <option key={service.slug} value={service.slug}>{service.title}</option>)}
        </select></label>
      </div>
      {!services.length ? <p className="cms-editor-warning">Para publicar un plan, primero publicá un <Link href="/admin/servicios">servicio</Link>.</p> :
        serviceSlug && !selectedService && <p className="cms-editor-warning">El plan no será visible mientras su servicio esté sin publicar.</p>}
    </EditorSection>
    <EditorSection title="Qué recibe el cliente" hint="Completá lo que incluye y lo que queda fuera de la propuesta.">
      <div className="cms-fields">
        <label>Qué incluye <small>Hasta ocho, uno por línea</small>
          <textarea className="cms-input" name="inclusions" maxLength={1455} rows={4} defaultValue={plan?.inclusions.join("\n")} /></label>
        <label>Qué no incluye <small>Hasta ocho, uno por línea</small>
          <textarea className="cms-input" name="exclusions" maxLength={1455} rows={4} defaultValue={plan?.exclusions.join("\n")} /></label>
      </div>
    </EditorSection>
    <EditorSection title="Precio y visibilidad" hint="La home muestra hasta tres planes destacados según su orden.">
      <PriceFields price={price} />
      <label>Orden de presentación<Input name="sortOrder" type="number" min={0} step={1} required defaultValue={plan?.sortOrder ?? 0} /></label>
      <label className="cms-check"><input type="checkbox" name="featured" defaultChecked={plan?.featured ?? false} /> Mostrar también en la home</label>
    </EditorSection>
  </EditorFrame>;
}
