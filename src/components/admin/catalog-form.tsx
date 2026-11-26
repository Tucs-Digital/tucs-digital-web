"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { CheckboxField, SelectField, Textarea } from "@/components/ui/form-controls";
import { serviceChange, serviceIcons, type ServiceContent } from "@/lib/cms/schema";
import { serviceDefaults } from "@/lib/content/service-defaults";
import type { ServiceMedia } from "@/lib/content/service-media";
import { EditorFrame, EditorSection, EditorSlug } from "./editor-frame";
import { PriceFields, usePriceFields } from "./price-fields";
import { useCatalogEditor, type EditorEntry } from "./use-catalog-editor";
import { ServiceImageEditor, ServiceImagePreview } from "./service-image-editor";
import { RichTextField } from "./rich-text-field";
import { EditorListField } from "./editor-list-field";
import type { EditorialText } from "@/lib/content/service-rich-text";
import { servicePageDefaults } from "@/lib/content/service-page";
import { ServicePageFields } from "./service-page-fields";

const iconOptions = [{ value: "", label: "Automático" }, ...Object.entries(serviceIcons).map(([value, label]) => ({ value, label }))];
const areaOptions = [{ value: "", label: "Sin preselección" }, ...serviceDefaults.map(item => ({ value: item.id, label: item.title }))];

export function ServiceForm({ entry, imagesEnabled, related = [], publishedPlans = [] }: {
  entry?: EditorEntry<ServiceContent>; imagesEnabled: boolean; related?: { slug: string; title: string }[];
  publishedPlans?: { id: string; title: string }[];
}) {
  const service = entry?.fields;
  const editor = useCatalogEditor({ kind: "servicios", entry, schema: serviceChange,
    initialTitle: service?.name, initialSummary: service?.summary });
  const price = usePriceFields(service, "minor");
  const [faq, setFaq] = useState(() => (service?.faq ?? []).map((item, i) => ({ ...item, key: String(i) })));
  const [longDescription, setLongDescription] = useState<EditorialText | undefined>(service?.longDescription);
  const [scope, setScope] = useState<EditorialText | undefined>(service?.scope);
  const [features, setFeatures] = useState(service?.features ?? []);
  const [exclusions, setExclusions] = useState(service?.exclusions ?? []);
  const [icon, setIcon] = useState<string>(service?.icon ?? "");
  const [briefArea, setBriefArea] = useState<string>(service?.briefArea === null ? "" :
    service?.briefArea ?? serviceDefaults.find(item => item.id === entry?.slug)?.id ?? "");
  const [media, setMedia] = useState<ServiceMedia>(service?.media ?? { gallery: [] });
  const [uploading, setUploading] = useState(false);
  const [page, setPage] = useState(() => service?.page ?? servicePageDefaults(entry?.slug));
  const changeFaq = (next: typeof faq) => { setFaq(next); editor.markDirty(); };

  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const numeric = (key: string) => form.get(key) === "" ? null : Number(form.get(key));
    const benefits = features.map(s => s.trim()).filter(Boolean);
    const audience = String(form.get("audience") ?? "").trim();
    const excluded = exclusions.map(s => s.trim()).filter(Boolean);
    if (price.mode !== "quote" && price.value.amountMinor === null) {
      editor.setError("Ingresá un importe válido en unidades menores."); return;
    }
    void editor.change("save", {
      name: editor.title, summary: editor.summary, sortOrder: numeric("sortOrder"), featured: form.has("featured"),
      ...(icon ? { icon } : {}), ...(longDescription ? { longDescription } : {}), ...(benefits.length ? { features: benefits } : {}),
      ...(audience ? { audience } : {}), ...(scope ? { scope } : {}), ...(excluded.length ? { exclusions: excluded } : {}),
      ...(faq.length ? { faq: faq.map(({ question, answer }) => ({ question, answer })) } : {}), briefArea: briefArea || null,
      ...(media.cover || media.gallery.length ? { media } : {}),
      page,
      ...price.value,
    });
  }
  return <EditorFrame editor={{ ...editor, busy: editor.busy || uploading }} onSave={save}
    archiveNote="El servicio y sus planes dejarán de mostrarse. Si volvés a publicar el servicio, sus planes aún publicados volverán a mostrarse."
    media={entry && media.cover && imagesEnabled && <ServiceImagePreview slug={entry.slug} image={media.cover} className="cms-preview-image" />}
    previewDetail={<><p className="cms-preview-detail">{price.preview}</p>
      {entry && <Link className="cms-row-link" href={`/admin/servicios/vista-previa/${entry.slug}`}
        prefetch={false} target="_blank" rel="noopener noreferrer">Abrir vista previa del borrador guardado</Link>}</>}>
    <EditorSection title="Presentación" hint="Explicá en una frase qué problema resuelve este servicio.">
      <label>Nombre del servicio
        <Input name="name" required maxLength={160} value={editor.title} onChange={event => editor.editTitle(event.target.value)} />
      </label>
      <label>Resumen<Textarea name="summary" required maxLength={2000} rows={3}
        value={editor.summary} onChange={event => editor.setSummary(event.target.value)} /></label>
      <EditorSlug editor={editor} />
    </EditorSection>
    <EditorSection title="Imágenes del servicio" hint="Una portada y hasta cuatro imágenes de galería, visibles sólo al publicar.">
      <ServiceImageEditor slug={entry?.slug} enabled={imagesEnabled} media={media} uploading={uploading}
        onUploading={setUploading} onChange={value => { setMedia(value); editor.markDirty(); }} />
    </EditorSection>
    <EditorSection title="Detalle del servicio" hint="Ampliá sólo lo que ayude a entender la propuesta. Estos campos son opcionales.">
      <RichTextField label="Descripción ampliada" hint="Opcional · para la ficha de servicio" value={longDescription}
        max={4000} disabled={editor.busy || uploading} onChange={value => { setLongDescription(value); editor.markDirty(); }} />
      <RichTextField label="Alcance del servicio" value={scope} max={1600} disabled={editor.busy || uploading}
        onChange={value => { setScope(value); editor.markDirty(); }} />
      <label>Para quién es<Textarea name="audience" maxLength={500} rows={3} defaultValue={service?.audience} /></label>
      <div className="cms-fields">
        <EditorListField label="Beneficios" addLabel="Agregar beneficio" values={features} onChange={value => { setFeatures(value); editor.markDirty(); }} />
        <EditorListField label="Qué queda fuera" addLabel="Agregar exclusión" values={exclusions} onChange={value => { setExclusions(value); editor.markDirty(); }} />
      </div>
    </EditorSection>
    <EditorSection title="Preguntas frecuentes" hint={faq.length ? `${faq.length} de 6 preguntas` : "No hay preguntas todavía. Agregá sólo las que ayuden a decidir."}>
        {faq.map((item, i) => <div className="cms-faq-editor" key={item.key}>
          <label>Pregunta {i + 1}<Input required maxLength={150} value={item.question}
            onChange={e => changeFaq(faq.map((row, j) => j === i ? { ...row, question: e.target.value } : row))} /></label>
          <RichTextField label={`Respuesta ${i + 1}`} required max={750} disabled={editor.busy || uploading} value={item.answer}
            onChange={value => changeFaq(faq.map((row, j) => j === i ? { ...row, answer: value } : row))} />
          <button className="cms-row-link" type="button" onClick={() => changeFaq(faq.filter((_, j) => j !== i))}>Quitar pregunta {i + 1}</button>
        </div>)}
        <button className="cms-action-secondary" type="button" disabled={faq.length >= 6}
          onClick={() => changeFaq([...faq, { key: crypto.randomUUID(), question: "", answer: "" }])}>Agregar pregunta</button>
    </EditorSection>
    <EditorSection title="Precio" hint="Definí si se cotiza a medida o si querés mostrar un valor orientativo.">
      <PriceFields price={price} onChange={editor.markDirty} />
      <p className="cms-editor-side-note">Este precio sólo se muestra si no hay planes publicados. Gestioná los paquetes en <Link className="cms-row-link" href="/admin/planes">Planes</Link>.</p>
    </EditorSection>
    <EditorSection title="Visibilidad" hint="Ajustá dónde aparece el servicio y qué área se propone en el brief.">
      <div className="cms-fields">
        <SelectField label="Icono" value={icon} options={iconOptions} onValueChange={value => { setIcon(value); editor.markDirty(); }} />
        <label>Orden de presentación<Input type="number" name="sortOrder" required min={0} step={1} defaultValue={service?.sortOrder ?? 0} /></label>
      </div>
      <SelectField label="Área del brief" hint="Opcional · no cambia las opciones del formulario" value={briefArea}
        options={areaOptions} onValueChange={value => { setBriefArea(value); editor.markDirty(); }} />
      <CheckboxField name="featured" label="Mostrar también en la home" defaultChecked={service?.featured ?? true} onCheckedChange={editor.markDirty} />
    </EditorSection>
    <ServicePageFields value={page} related={related.filter(item => item.slug !== entry?.slug)} publishedPlans={publishedPlans} disabled={editor.busy || uploading}
      onChange={value => { setPage(value); editor.markDirty(); }} />
  </EditorFrame>;
}
