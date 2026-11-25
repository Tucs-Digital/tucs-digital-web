"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { serviceChange, serviceIcons, type ServiceContent } from "@/lib/cms/schema";
import { serviceDefaults } from "@/lib/content/service-defaults";
import type { ServiceMedia } from "@/lib/content/service-media";
import { EditorFrame, EditorSection, EditorSlug } from "./editor-frame";
import { PriceFields, usePriceFields } from "./price-fields";
import { useCatalogEditor, type EditorEntry } from "./use-catalog-editor";
import { ServiceImageEditor, ServiceImagePreview } from "./service-image-editor";

export function ServiceForm({ entry, imagesEnabled }: { entry?: EditorEntry<ServiceContent>; imagesEnabled: boolean }) {
  const service = entry?.fields;
  const editor = useCatalogEditor({ kind: "servicios", entry, schema: serviceChange,
    initialTitle: service?.name, initialSummary: service?.summary });
  const price = usePriceFields(service, "minor");
  const [faq, setFaq] = useState(service?.faq ?? []);
  const [media, setMedia] = useState<ServiceMedia>(service?.media ?? { gallery: [] });
  const [uploading, setUploading] = useState(false);
  const changeFaq = (next: typeof faq) => { setFaq(next); editor.markDirty(); };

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
    if (price.mode !== "quote" && price.value.amountMinor === null) {
      editor.setError("Ingresá un importe válido en unidades menores."); return;
    }
    void editor.change("save", {
      name: editor.title, summary: editor.summary, sortOrder: numeric("sortOrder"), featured: form.has("featured"),
      ...(icon ? { icon } : {}), ...(longDescription ? { longDescription } : {}), ...(features.length ? { features } : {}),
      ...(audience ? { audience } : {}), ...(scope ? { scope } : {}), ...(exclusions.length ? { exclusions } : {}),
      ...(faq.length ? { faq } : {}), briefArea: form.get("briefArea") || null,
      ...(media.cover || media.gallery.length ? { media } : {}),
      ...price.value,
    });
  }
  return <EditorFrame editor={{ ...editor, busy: editor.busy || uploading }} onSave={save}
    archiveNote="El servicio y sus planes dejarán de mostrarse. Si volvés a publicar el servicio, sus planes aún publicados volverán a mostrarse."
    media={entry && media.cover && imagesEnabled && <ServiceImagePreview slug={entry.slug} image={media.cover} className="cms-preview-image" />}
    previewDetail={<p className="cms-preview-detail">{price.preview}</p>}>
    <EditorSection title="Presentación" hint="Explicá en una frase qué problema resuelve este servicio.">
      <label>Nombre del servicio
        <Input name="name" required maxLength={160} value={editor.title} onChange={event => editor.editTitle(event.target.value)} />
      </label>
      <label>Resumen<textarea className="cms-input" name="summary" required maxLength={2000} rows={3}
        value={editor.summary} onChange={event => editor.setSummary(event.target.value)} /></label>
      <EditorSlug editor={editor} />
    </EditorSection>
    <EditorSection title="Imágenes del servicio" hint="Una portada y hasta cuatro imágenes de galería, visibles sólo al publicar.">
      <ServiceImageEditor slug={entry?.slug} enabled={imagesEnabled} media={media} uploading={uploading}
        onUploading={setUploading} onChange={value => { setMedia(value); editor.markDirty(); }} />
    </EditorSection>
    <EditorSection title="Detalle del servicio" hint="Ampliá sólo lo que ayude a entender la propuesta. Estos campos son opcionales.">
      <label>Descripción ampliada <small>Opcional · para la ficha de servicio</small>
        <textarea className="cms-input" name="longDescription" maxLength={4000} rows={4} defaultValue={service?.longDescription} /></label>
      <label>Beneficios <small>Hasta ocho, uno por línea</small>
        <textarea className="cms-input" name="features" maxLength={1455} rows={3} defaultValue={service?.features?.join("\n")} /></label>
      <div className="cms-fields">
        <label>Para quién es<textarea className="cms-input" name="audience" maxLength={500} rows={3} defaultValue={service?.audience} /></label>
        <label>Alcance del servicio<textarea className="cms-input" name="scope" maxLength={1600} rows={3} defaultValue={service?.scope} /></label>
      </div>
      <label>Qué queda fuera <small>Hasta ocho, uno por línea</small>
        <textarea className="cms-input" name="exclusions" maxLength={1455} rows={3} defaultValue={service?.exclusions?.join("\n")} /></label>
    </EditorSection>
    <EditorSection title="Preguntas frecuentes" hint={faq.length ? `${faq.length} de 6 preguntas` : "No hay preguntas todavía. Agregá sólo las que ayuden a decidir."}>
        {faq.map((item, i) => <div className="cms-faq-editor" key={i}>
          <label>Pregunta {i + 1}<Input required maxLength={150} value={item.question}
            onChange={e => changeFaq(faq.map((row, j) => j === i ? { ...row, question: e.target.value } : row))} /></label>
          <label>Respuesta {i + 1}<textarea className="cms-input" required maxLength={750} rows={3} value={item.answer}
            onChange={e => changeFaq(faq.map((row, j) => j === i ? { ...row, answer: e.target.value } : row))} /></label>
          <button className="cms-row-link" type="button" onClick={() => changeFaq(faq.filter((_, j) => j !== i))}>Quitar pregunta {i + 1}</button>
        </div>)}
        <button className="cms-action-secondary" type="button" disabled={faq.length >= 6}
          onClick={() => changeFaq([...faq, { question: "", answer: "" }])}>Agregar pregunta</button>
    </EditorSection>
    <EditorSection title="Precio" hint="Definí si se cotiza a medida o si querés mostrar un valor orientativo.">
      <PriceFields price={price} />
      <p className="cms-editor-side-note">Este precio sólo se muestra si no hay planes publicados. Gestioná los paquetes en <Link className="cms-row-link" href="/admin/planes">Planes</Link>.</p>
    </EditorSection>
    <EditorSection title="Visibilidad" hint="Ajustá dónde aparece el servicio y qué área se propone en el brief.">
      <div className="cms-fields">
        <label>Icono<select name="icon" className="cms-input" defaultValue={service?.icon ?? ""}>
          <option value="">Automático</option>{Object.entries(serviceIcons).map(([id, title]) => <option key={id} value={id}>{title}</option>)}
        </select></label>
        <label>Orden de presentación<Input type="number" name="sortOrder" required min={0} step={1} defaultValue={service?.sortOrder ?? 0} /></label>
      </div>
      <label>Área del brief <small>Opcional · no cambia las opciones del formulario</small>
        <select className="cms-input" name="briefArea" defaultValue={service?.briefArea === null ? ""
          : service?.briefArea ?? serviceDefaults.find(item => item.id === entry?.slug)?.id ?? ""}>
          <option value="">Sin preselección</option>
          {serviceDefaults.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
        </select></label>
      <label className="cms-check"><input type="checkbox" name="featured" defaultChecked={service?.featured ?? true} /> Mostrar también en la home</label>
    </EditorSection>
  </EditorFrame>;
}
