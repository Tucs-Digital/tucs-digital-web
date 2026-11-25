"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { statusLabels } from "@/lib/cms/catalogs";
import { projectChange, type ProjectContent } from "@/lib/cms/schema";
import { projectCovers } from "@/lib/content/project-covers";
import Image from "next/image";

type Entry = {
  slug: string; version: string; fields: ProjectContent; canPublish: boolean;
  status: keyof typeof statusLabels; publishedTitle: string | null;
};
const notice = { save: "Borrador guardado.", publish: "Proyecto publicado.", archive: "Proyecto archivado." };

export function ProjectForm({ entry }: { entry?: Entry }) {
  const router = useRouter();
  const [slug, setSlug] = useState(entry?.slug ?? "");
  const [customSlug, setCustomSlug] = useState(!!entry);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const fields = entry?.fields;
  const [coverId, setCoverId] = useState<keyof typeof projectCovers | "">(fields?.cover?.id ?? "");

  async function change(action: keyof typeof notice, nextFields?: unknown) {
    if (busy) return;
    setError("");
    setMessage("");
    const common = { slug, action, version: entry?.version ?? null };
    const parsed = projectChange.safeParse(action === "save" ? { ...common, fields: nextFields } : common);
    if (!parsed.success) { setError(parsed.error.issues[0].message); return; }
    setBusy(true);
    try {
      const response = await fetch("/api/admin/catalog/proyectos", {
        method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      if (!response.ok) {
        const result = await response.json();
        setError(response.status === 401 ? "La sesión venció. Volvé a iniciar sesión antes de guardar." : result.error);
        setBusy(false);
        return;
      }
      setMessage(notice[action]);
      const path = `/admin/proyectos/editar/${slug}` as const;
      if (!entry) router.replace(path);
      else router.refresh();
      // El cambio de versión del servidor vuelve a montar el editor.
    } catch {
      setError("No se pudo confirmar el cambio. Revisá el catálogo antes de reintentar.");
      setBusy(false);
    }
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const order = form.get("sortOrder");
    const category = String(form.get("category") ?? "").trim();
    const url = String(form.get("website") ?? "").trim();
    void change("save", { title: form.get("title"), summary: form.get("summary"),
      sortOrder: order === "" ? null : Number(order), featured: form.has("featured"),
      ...(category ? { category } : {}),
      ...(coverId ? { cover: { id: coverId, alt: form.get("coverAlt") } } : {}),
      ...(url ? { website: { url, approved: form.has("websiteApproved") } } : {}),
    });
  }

  return <form onSubmit={save} onChange={() => setDirty(true)} className="cms-card cms-editor" method="post" aria-busy={busy}>
    <div className="cms-note">
      Estado: <strong>{entry ? statusLabels[entry.status] : "Nuevo borrador"}</strong>
      {entry?.publishedTitle && <> · Versión pública: <strong>{entry.publishedTitle}</strong>
        {entry.canPublish && <> · Cambios sin publicar</>}</>}
    </div>
    <fieldset disabled={busy}><legend>Contenido editorial</legend>
      <label>Título del proyecto
        <Input name="title" required maxLength={160} defaultValue={fields?.title}
          onChange={e => { if (!customSlug) setSlug(e.target.value.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
            .toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 100).replace(/^-|-$/g, "")); }} />
      </label>
      <label>Slug <small>{entry ? "Identificador permanente" : "Se sugiere a partir del título"}</small>
        <Input value={slug} onChange={e => { setSlug(e.target.value); setCustomSlug(true); }}
          readOnly={!!entry} required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={100} />
      </label>
      <label>Resumen<textarea className="cms-input" name="summary" required maxLength={2000} rows={4} defaultValue={fields?.summary} /></label>
      <label>Categoría <small>Opcional</small><Input name="category" maxLength={56} defaultValue={fields?.category} /></label>
      <label>Portada <small>Biblioteca local de demostración; no sube archivos.</small>
        <select className="cms-input" value={coverId} onChange={e => setCoverId(e.target.value as typeof coverId)}>
          <option value="">Sin portada</option>
          {Object.entries(projectCovers).map(([id, cover]) => <option key={id} value={id}>{cover.label}</option>)}
        </select>
      </label>
      {coverId && <>
        <Image src={projectCovers[coverId].src} width={192} height={120} alt="" unoptimized />
        <label>Texto alternativo de la portada
          <Input name="coverAlt" required maxLength={180} defaultValue={fields?.cover?.alt} />
        </label>
      </>}
      <label>Sitio del proyecto <small>Opcional · HTTPS</small>
        <Input name="website" type="url" maxLength={400} defaultValue={fields?.website?.url} />
      </label>
      <label className="cms-check"><input type="checkbox" name="websiteApproved" defaultChecked={fields?.website?.approved} /> Verifiqué que el enlace funciona y que puedo publicarlo</label>
      <label>Orden de presentación<Input type="number" name="sortOrder" required min={0} step={1} defaultValue={fields?.sortOrder ?? 0} /></label>
      <label className="cms-check"><input type="checkbox" name="featured" defaultChecked={fields?.featured} /> Proyecto destacado</label>
    </fieldset>
    <p className="cms-note">Guardar borrador no cambia la web. Publicar aplica la versión guardada en el emulador local. No se requiere imagen.</p>
    <p role="alert" className="cms-error">{error}</p>
    {message && <p role="status" className="cms-notice">{message}</p>}
    <div className="cms-actions">
      <button className="cms-primary" disabled={busy || (!!entry && !dirty)}>Guardar borrador</button>
      {entry?.canPublish && <button type="button" className="cms-link" disabled={busy || dirty}
        onClick={() => void change("publish")}>{entry.status === "published" ? "Republicar" : "Publicar"}</button>}
      {entry && entry.status !== "archived" && !confirm && <button type="button" className="cms-link" disabled={busy || dirty}
        onClick={() => setConfirm(true)}>Archivar</button>}
      <Link href="/admin/proyectos">Volver al catálogo</Link>
    </div>
    {confirm && <div className="cms-notice">
      <p>El proyecto dejará de mostrarse en el sitio público. La ficha y el borrador se conservan.</p>
      <button type="button" className="cms-link" disabled={busy || dirty} onClick={() => void change("archive")}>Confirmar archivo</button>
      {" · "}<button type="button" className="cms-link" disabled={busy} onClick={() => setConfirm(false)}>Cancelar</button>
    </div>}
  </form>;
}
