"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/form-controls";
import { serviceIndexChange, serviceIndexDefaults, serviceIndexSlug, type ServiceIndexCopy } from "@/lib/content/service-index";
import { EditorFrame, EditorSection } from "./editor-frame";
import { SeoFields } from "./service-page-fields";
import { useCatalogEditor, type EditorEntry } from "./use-catalog-editor";

export function ServiceIndexForm({ entry }: { entry?: EditorEntry<ServiceIndexCopy> }) {
  const fields = entry?.fields ?? serviceIndexDefaults;
  const editor = useCatalogEditor({ kind: "servicios", entry, schema: serviceIndexChange, initialTitle: fields.title, initialSummary: fields.summary,
    fixedSlug: serviceIndexSlug, endpoint: "/api/admin/servicios/catalogo", messages: { publish: "Catálogo publicado." } });
  const [seo, setSeo] = useState(fields.seo);
  return <EditorFrame editor={editor} onSave={event => {
    event.preventDefault();
    void editor.change("save", { title: editor.title, summary: editor.summary, sortOrder: 0, seo });
  }}>
    <EditorSection title="Encabezado del catálogo" hint="Estos textos sólo cambian el índice /servicios, no la home ni las fichas.">
      <label>Título del catálogo<Input required maxLength={160} value={editor.title}
        onChange={event => editor.editTitle(event.target.value)} /></label>
      <label>Introducción del catálogo<Textarea required rows={4} maxLength={2000} value={editor.summary}
        onChange={event => editor.setSummary(event.target.value)} /></label>
    </EditorSection>
    <EditorSection title="SEO del catálogo">
      <SeoFields value={seo} onChange={value => { setSeo(value); editor.markDirty(); }} />
    </EditorSection>
  </EditorFrame>;
}
