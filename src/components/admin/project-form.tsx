"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { CheckboxField, SelectField, Textarea } from "@/components/ui/form-controls";
import { projectChange, type ProjectContent } from "@/lib/cms/schema";
import { projectCovers } from "@/lib/content/project-covers";
import { EditorFrame, EditorSection, EditorSlug } from "./editor-frame";
import { useCatalogEditor, type EditorEntry } from "./use-catalog-editor";

const covers = [{ value: "", label: "Sin portada" }, ...Object.entries(projectCovers).map(([value, cover]) => ({ value, label: cover.label }))];

export function ProjectForm({ entry }: { entry?: EditorEntry<ProjectContent> }) {
  const fields = entry?.fields;
  const editor = useCatalogEditor({ kind: "proyectos", entry, schema: projectChange,
    initialTitle: fields?.title, initialSummary: fields?.summary });
  const [coverId, setCoverId] = useState<keyof typeof projectCovers | "">(fields?.cover?.id ?? "");
  const [alt, setAlt] = useState(fields?.cover?.alt ?? "");
  const [category, setCategory] = useState(fields?.category ?? "");
  const [website, setWebsite] = useState(fields?.website?.url ?? "");
  const [approved, setApproved] = useState(fields?.website?.approved ?? false);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const order = form.get("sortOrder");
    void editor.change("save", { title: editor.title, summary: editor.summary,
      sortOrder: order === "" ? null : Number(order), featured: form.has("featured"),
      ...(category.trim() ? { category } : {}),
      ...(coverId ? { cover: { id: coverId, alt } } : {}),
      ...(website.trim() ? { website: { url: website, approved } } : {}),
    });
  }

  return <EditorFrame editor={editor} onSave={save}
    archiveNote="El proyecto dejará de mostrarse en el sitio público. La ficha y su borrador se conservan."
    media={coverId && <Image className="cms-preview-image" src={projectCovers[coverId].src} width={480} height={270} alt={alt} />}
    previewDetail={category.trim() && <p className="cms-preview-detail">{category}</p>}>
    <EditorSection title="Ficha del proyecto" hint="Lo esencial para contar qué hiciste.">
      <label>Título del proyecto
        <Input name="title" required maxLength={160} value={editor.title} onChange={event => editor.editTitle(event.target.value)} />
      </label>
      <label>Resumen<Textarea name="summary" required maxLength={2000} rows={4}
        value={editor.summary} onChange={event => editor.setSummary(event.target.value)} /></label>
      <div className="cms-fields">
        <label>Categoría (opcional)<Input name="category" maxLength={56} value={category} onChange={event => setCategory(event.target.value)} /></label>
        <EditorSlug editor={editor} />
      </div>
    </EditorSection>
    <EditorSection title="Portada y enlace" hint="Agregá contexto visual o enlazá el proyecto terminado, si está disponible.">
      <SelectField label="Portada" hint="Imágenes de la biblioteca local. Todavía no se pueden subir archivos."
        value={coverId} options={covers} onValueChange={value => { setCoverId(value as typeof coverId); editor.markDirty(); }} />
      {coverId && <label>Texto alternativo de la portada
        <Input name="coverAlt" required maxLength={180} value={alt} onChange={event => setAlt(event.target.value)} />
      </label>}
      <label>Sitio del proyecto
        <Input name="website" type="url" maxLength={400} placeholder="https://" value={website}
          onChange={event => { setWebsite(event.target.value); setApproved(false); }} />
        <small>Opcional. Sólo se publican enlaces HTTPS verificados.</small>
      </label>
      {website.trim() && <CheckboxField label="Verifiqué que el enlace funciona y que puedo publicarlo" name="websiteApproved" required
        checked={approved} onCheckedChange={value => { setApproved(value === true); editor.markDirty(); }} />}
    </EditorSection>
    <EditorSection title="Visibilidad" hint="Un número menor coloca la ficha antes en el catálogo.">
      <label>Orden de presentación<Input type="number" name="sortOrder" required min={0} step={1} defaultValue={fields?.sortOrder ?? 0} /></label>
      <CheckboxField label="Proyecto destacado" name="featured" defaultChecked={fields?.featured} onCheckedChange={editor.markDirty} />
    </EditorSection>
  </EditorFrame>;
}
