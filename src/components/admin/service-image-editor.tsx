"use client";

import Image from "next/image";
import { ArrowDown, ArrowUp, ImagePlus, Trash2 } from "lucide-react";
import { useId, useState, type ChangeEvent } from "react";
import { Input } from "@/components/ui/input";
import { serviceGalleryLimit, serviceImageId, serviceImageLimit, serviceImageMime, serviceImagePath,
  type ServiceImage, type ServiceMedia } from "@/lib/content/service-media";

export function ServiceImagePreview({ slug, image, className }: { slug: string; image: ServiceImage; className?: string }) {
  return <Image src={serviceImagePath(slug, image.id, true)} width={480} height={270} alt={image.alt} className={className} unoptimized />;
}

function ImageCaptionFields({ image, name, onChange }: {
  image: ServiceImage; name: string; onChange: (patch: Partial<ServiceImage>) => void;
}) {
  return <div className="cms-field">
    <label>Título de {name}<Input maxLength={120} value={image.label ?? ""}
      onChange={event => onChange({ label: event.target.value })} /></label>
    <label>Pie de {name}<Input maxLength={320} value={image.caption ?? ""}
      onChange={event => onChange({ caption: event.target.value })} /></label>
  </div>;
}

export function ServiceImageEditor({ slug, enabled, media, uploading, onUploading, onChange }: {
  slug?: string; enabled: boolean; media: ServiceMedia; uploading: boolean; onUploading: (value: boolean) => void;
  onChange: (media: ServiceMedia) => void;
}) {
  const group = useId();
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  if (!enabled) return <p className="cms-editor-side-note">El almacenamiento de imágenes no está habilitado en este entorno.</p>;
  if (!slug) return <p className="cms-editor-side-note">Guardá la ficha como borrador para habilitar las subidas.</p>;
  const service = slug;

  async function upload(event: ChangeEvent<HTMLInputElement>, kind: "cover" | "gallery") {
    event.stopPropagation();
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || uploading) return;
    if (kind === "gallery" && media.gallery.length >= serviceGalleryLimit) return;
    setFeedback("");
    setError("");
    if (!serviceImageMime.some(mime => mime === file.type)) { setError("Elegí un JPG, PNG o WebP."); return; }
    if (file.size > serviceImageLimit) { setError("La imagen supera el máximo de 3 MiB."); return; }
    onUploading(true);
    try {
      const response = await fetch(`/api/admin/media/servicios/${service}`, {
        method: "POST", credentials: "same-origin", redirect: "error", headers: { "Content-Type": file.type },
        body: file, signal: AbortSignal.timeout(20000),
      });
      const result = await response.json().catch(() => null);
      if (response.status !== 201 || !serviceImageId.safeParse(result?.id).success) {
        setError(response.status === 401 ? "La sesión venció. Volvé a iniciar sesión antes de subir imágenes." :
          typeof result?.error === "string" ? result.error : "No se pudo confirmar la subida.");
        return;
      }
      const image = { id: result.id as string, alt: "" };
      onChange(kind === "cover" ? { ...media, cover: image } : { ...media, gallery: [...media.gallery, image] });
      setFeedback("Imagen subida. Ya podés guardar el borrador.");
    } catch {
      setError("No se pudo confirmar la subida. Revisá la conexión.");
    } finally { onUploading(false); }
  }

  function move(index: number, shift: number) {
    const gallery = [...media.gallery], next = index + shift;
    if (next < 0 || next >= gallery.length) return;
    [gallery[index], gallery[next]] = [gallery[next], gallery[index]];
    onChange({ ...media, gallery });
  }

  return <>
    <p className="cms-editor-side-note">JPG, PNG o WebP estáticos, hasta 3 MiB. Quitar una imagen de la ficha no borra el archivo de R2.</p>
    <div className="cms-media-uploads">
      <div className="cms-media-upload">
        <input className="sr-only" id={`${group}-cover`} type="file" accept={serviceImageMime.join(",")} aria-label="Archivo de portada"
          disabled={uploading} onChange={event => void upload(event, "cover")} />
        <label className="cms-action-secondary" htmlFor={`${group}-cover`}><ImagePlus size={16} aria-hidden="true" />{media.cover ? "Cambiar portada" : "Subir portada"}</label>
      </div>
      {media.gallery.length < serviceGalleryLimit && <div className="cms-media-upload">
        <input className="sr-only" id={`${group}-gallery`} type="file" accept={serviceImageMime.join(",")} aria-label="Archivo para galería"
          disabled={uploading} onChange={event => void upload(event, "gallery")} />
        <label className="cms-action-secondary" htmlFor={`${group}-gallery`}><ImagePlus size={16} aria-hidden="true" />Agregar a la galería</label>
      </div>}
    </div>
    {media.cover && <div className="cms-media-row">
      <ServiceImagePreview slug={service} image={media.cover} />
      <div className="cms-field">
        <label>Texto alternativo de la portada<Input maxLength={180} value={media.cover.alt}
          onChange={event => onChange({ ...media, cover: { ...media.cover!, alt: event.target.value } })} />
          <small>Opcional · Describí la imagen si aporta información.</small></label>
        <ImageCaptionFields name="portada" image={media.cover}
          onChange={patch => onChange({ ...media, cover: { ...media.cover!, ...patch } })} />
      </div>
      <button type="button" className="cms-action-secondary" aria-label="Quitar portada"
        onClick={() => onChange({ gallery: media.gallery })}><Trash2 size={16} aria-hidden="true" /></button>
    </div>}
    {media.gallery.map((image, i) => <div key={image.id} className="cms-media-row">
      <ServiceImagePreview slug={service} image={image} />
      <div className="cms-field">
        <label>Texto alternativo de la imagen {i + 1}<Input maxLength={180} value={image.alt}
          onChange={event => onChange({ ...media, gallery: media.gallery.map(row => row.id === image.id ? { ...row, alt: event.target.value } : row) })} />
          <small>Opcional · Describí la imagen si aporta información.</small></label>
        <ImageCaptionFields name={`imagen ${i + 1}`} image={image}
          onChange={patch => onChange({ ...media, gallery: media.gallery.map(row => row.id === image.id ? { ...row, ...patch } : row) })} />
      </div>
      <div className="cms-media-actions">
        <button type="button" className="cms-action-secondary" aria-label={`Subir imagen ${i + 1} de posición`} disabled={i === 0}
          onClick={() => move(i, -1)}><ArrowUp size={16} aria-hidden="true" /></button>
        <button type="button" className="cms-action-secondary" aria-label={`Bajar imagen ${i + 1} de posición`} disabled={i === media.gallery.length - 1}
          onClick={() => move(i, 1)}><ArrowDown size={16} aria-hidden="true" /></button>
        <button type="button" className="cms-action-secondary" aria-label={`Quitar imagen ${i + 1}`}
          onClick={() => onChange({ ...media, gallery: media.gallery.filter(row => row.id !== image.id) })}><Trash2 size={16} aria-hidden="true" /></button>
      </div>
    </div>)}
    {error && <p role="alert" className="cms-error">{error}</p>}
    <p role="status" className="cms-editor-side-note">{uploading ? "Subiendo imagen…" : feedback}</p>
  </>;
}
