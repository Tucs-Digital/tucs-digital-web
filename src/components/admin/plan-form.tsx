"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { CheckboxField, SelectField, Textarea } from "@/components/ui/form-controls";
import { planChange, type PlanContent } from "@/lib/cms/schema";
import { EditorFrame, EditorSection, EditorSlug } from "./editor-frame";
import { PriceFields, usePriceFields } from "./price-fields";
import { useCatalogEditor, type EditorEntry } from "./use-catalog-editor";
import { EditorListField } from "./editor-list-field";

export function PlanForm({ entry, services }: { entry?: EditorEntry<PlanContent>; services: { slug: string; title: string }[] }) {
  const plan = entry?.fields;
  const editor = useCatalogEditor({ kind: "planes", entry, schema: planChange,
    initialTitle: plan?.title, initialSummary: plan?.summary });
  const price = usePriceFields(plan, "major");
  const [serviceSlug, setServiceSlug] = useState(plan?.serviceSlug ?? "");
  const [inclusions, setInclusions] = useState(plan?.inclusions ?? []);
  const [exclusions, setExclusions] = useState(plan?.exclusions ?? []);
  const selectedService = services.find(service => service.slug === serviceSlug);
  const options = [
    ...(plan && !services.some(service => service.slug === plan.serviceSlug) ?
      [{ value: plan.serviceSlug, label: `${plan.serviceSlug} · No publicado` }] : []),
    ...services.map(service => ({ value: service.slug, label: service.title })),
  ];

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const cleanRows = (rows: string[]) => rows.map(line => line.trim()).filter(Boolean);
    if (price.mode !== "quote" && price.value.amountMinor === null) {
      editor.setError("Ingresá un importe sin separador de miles y con los decimales válidos para la moneda."); return;
    }
    void editor.change("save", {
      title: editor.title, serviceSlug, summary: editor.summary, sortOrder: Number(form.get("sortOrder")),
      inclusions: cleanRows(inclusions), exclusions: cleanRows(exclusions), featured: form.has("featured"),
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
      <label>Alcance del plan<Textarea name="summary" rows={3} required maxLength={2000}
        value={editor.summary} onChange={event => editor.setSummary(event.target.value)} /></label>
      <div className="cms-fields">
        <EditorSlug editor={editor} />
        <SelectField label="Servicio vinculado" placeholder="Elegí un servicio publicado" required value={serviceSlug}
          options={options} onValueChange={value => { setServiceSlug(value); editor.markDirty(); }} />
      </div>
      {!services.length ? <p className="cms-editor-warning">Para publicar un plan, primero publicá un <Link href="/admin/servicios">servicio</Link>.</p> :
        serviceSlug && !selectedService && <p className="cms-editor-warning">El plan no será visible mientras su servicio esté sin publicar.</p>}
    </EditorSection>
    <EditorSection title="Qué recibe el cliente" hint="Completá lo que incluye y lo que queda fuera de la propuesta.">
      <div className="cms-fields">
        <EditorListField label="Qué incluye" addLabel="Agregar incluido" values={inclusions} onChange={value => { setInclusions(value); editor.markDirty(); }} />
        <EditorListField label="Qué no incluye" addLabel="Agregar exclusión" values={exclusions} onChange={value => { setExclusions(value); editor.markDirty(); }} />
      </div>
    </EditorSection>
    <EditorSection title="Precio y visibilidad" hint="La home muestra hasta tres planes destacados según su orden.">
      <PriceFields price={price} onChange={editor.markDirty} />
      <label>Orden de presentación<Input name="sortOrder" type="number" min={0} step={1} required defaultValue={plan?.sortOrder ?? 0} /></label>
      <CheckboxField name="featured" label="Mostrar también en la home" defaultChecked={plan?.featured ?? false} onCheckedChange={editor.markDirty} />
    </EditorSection>
  </EditorFrame>;
}
