import { z } from "zod";

export const serviceImageLimit = 3 * 1024 * 1024;
export const serviceGalleryLimit = 4;
export const serviceImageMime = ["image/jpeg", "image/png", "image/webp"] as const;

export const serviceImageId = z.string().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
export const serviceImage = z.strictObject({
  id: serviceImageId,
  alt: z.string().trim().max(180).default(""),
  caption: z.string().trim().max(320).optional(),
  label: z.string().trim().max(120).optional(),
  dimensions: z.strictObject({ width: z.number().int().min(1).max(1920), height: z.number().int().min(1).max(1600) }).optional(),
});
export const serviceMedia = z.strictObject({
  cover: serviceImage.optional(),
  gallery: z.array(serviceImage).max(serviceGalleryLimit),
}).refine(({ cover, gallery }) => {
  const ids = [...(cover ? [cover.id] : []), ...gallery.map(image => image.id)];
  return new Set(ids).size === ids.length;
}, "Una imagen no puede repetirse en la ficha.");

export type ServiceImage = z.output<typeof serviceImage>;
export type ServiceMedia = z.output<typeof serviceMedia>;

export function serviceImagePath(slug: string, id: string, preview = false) {
  return `${preview ? "/api/admin/media/servicios" : "/media/servicios"}/${encodeURIComponent(slug)}/${encodeURIComponent(id)}`;
}

export function serviceImages(media?: ServiceMedia): ServiceImage[] {
  return media ? [...(media.cover ? [media.cover] : []), ...media.gallery] : [];
}
