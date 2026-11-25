"use client";

import Link from "next/link";
import { useRef, type FormEvent, type ReactNode } from "react";
import { Archive, ArrowLeft, Eye, Rocket, Save } from "lucide-react";
import { Input } from "@/components/ui/input";
import { catalogs } from "@/lib/cms/catalogs";
import { EditorialStatus } from "./editorial-status";
import type { EditorController } from "./use-catalog-editor";

export function EditorSection({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return <section className="cms-editor-section">
    <div className="cms-editor-section-heading"><h2>{title}</h2>{hint && <p>{hint}</p>}</div>
    <div className="cms-editor-section-fields">{children}</div>
  </section>;
}

export function EditorSlug({ editor }: { editor: EditorController }) {
  return <label>Slug
    <Input value={editor.slug} onChange={event => editor.editSlug(event.target.value)} readOnly={!!editor.entry}
      required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={100} />
    <small>{editor.entry ? "Identificador permanente." : "Se sugiere a partir del nombre y podés ajustarlo."}</small>
  </label>;
}

export function EditorFrame({ editor, children, onSave, archiveNote, media, previewDetail, publishBlocked = false, saveBlocked = false }: {
  editor: EditorController; children: ReactNode; onSave: (event: FormEvent<HTMLFormElement>) => void;
  archiveNote?: string; media?: ReactNode; previewDetail?: ReactNode; publishBlocked?: boolean; saveBlocked?: boolean;
}) {
  const { kind, entry, busy, dirty, title, summary, error } = editor;
  const catalog = catalogs[kind];
  const dialog = useRef<HTMLDialogElement>(null);
  const canPublish = entry?.canPublish && !publishBlocked;
  return <form method="post" className="cms-editor-workbench" onSubmit={onSave} onChange={editor.markDirty} aria-busy={busy}>
    <a className="cms-row-link cms-editor-preview-jump" href="#cms-editor-preview"><Eye size={16} aria-hidden="true" />Ver vista previa</a>
    <div className="cms-editor-body">
      <fieldset id="cms-editor-fields" tabIndex={-1} className="cms-editor-main" disabled={busy}>
        <legend className="sr-only">Contenido de la ficha</legend>
        {children}
      </fieldset>
      <aside className="cms-editor-aside" aria-label="Estado y vista previa de la ficha">
        <section className="cms-editor-side-card">
          <h2>Publicación</h2>
          <div className="cms-editor-release" role="status">
            <span className="sr-only">Estado: </span><EditorialStatus status={entry?.status ?? null} isNew={!entry} />
            {entry?.publishedTitle && <p>Versión pública: <strong>{entry.publishedTitle}</strong></p>}
            {entry?.status === "published" && entry.canPublish && <p className="cms-pending-note">Cambios sin publicar</p>}
          </div>
          <p className="cms-editor-side-note">El borrador se guarda en privado. Sólo al publicar se actualiza el sitio de este entorno.</p>
        </section>
        <section id="cms-editor-preview" tabIndex={-1} className="cms-editor-side-card cms-editor-preview" aria-label="Vista previa interna">
          <h2><Eye size={17} aria-hidden="true" />Vista previa</h2>
          <div className="cms-preview-content">
            {media}
            <div className="cms-preview-copy">
              <p className="cms-preview-type">{catalog.label}</p>
              <strong>{title.trim() || `Nombre del ${catalog.singular}`}</strong>
              <p className="cms-preview-summary">{summary.trim() || "Completá el resumen para verlo acá."}</p>
              {previewDetail}
            </div>
          </div>
          <p className="cms-editor-side-note">Vista interna del contenido actual, sin publicar.</p>
          <a className="cms-row-link cms-editor-preview-jump" href="#cms-editor-fields">
            <ArrowLeft size={16} aria-hidden="true" />Volver a los campos
          </a>
        </section>
      </aside>
    </div>
    <div className="cms-editor-footer">
      <p role="alert" className="cms-error">{error}</p>
      <div className="cms-editor-toolbar">
        <div className="cms-editor-nav">
          <Link href={catalog.path}><ArrowLeft size={16} aria-hidden="true" />Volver al catálogo</Link>
          <p role="status">{busy ? "Aplicando cambios…" : dirty ? "Edición sin guardar" : entry ? "Ficha guardada" : "Nueva ficha"}</p>
        </div>
        <div className="cms-editor-buttons">
          {archiveNote && entry && entry.status !== "archived" && <button type="button" className="cms-action-secondary"
            disabled={busy || dirty} onClick={() => dialog.current?.showModal()}><Archive size={16} aria-hidden="true" />Archivar</button>}
          <button type="submit" className={canPublish && !dirty ? "cms-action-secondary" : "cms-action-primary"}
            disabled={busy || saveBlocked || (!!entry && !dirty)}><Save size={16} aria-hidden="true" />Guardar borrador</button>
          {entry?.canPublish && <button type="button" className="cms-action-primary" disabled={busy || dirty || publishBlocked}
            onClick={() => void editor.change("publish")}><Rocket size={16} aria-hidden="true" />
            {entry.status === "published" ? "Republicar" : "Publicar"}</button>}
        </div>
      </div>
    </div>
    {archiveNote && <dialog ref={dialog} className="cms-archive-dialog" aria-labelledby="cms-archive-title">
      <h2 id="cms-archive-title">¿Archivar {catalog.singular}?</h2>
      <p>{archiveNote}</p>
      <div className="cms-editor-buttons">
        <button type="button" className="cms-action-secondary" onClick={() => dialog.current?.close()}>Cancelar</button>
        <button type="button" className="cms-action-primary" disabled={busy || dirty}
          onClick={() => { dialog.current?.close(); void editor.change("archive"); }}>Confirmar archivo</button>
      </div>
    </dialog>}
  </form>;
}
