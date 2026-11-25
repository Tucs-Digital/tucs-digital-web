import "server-only";
import sharp from "sharp";
import { serviceImageLimit, serviceImageMime } from "../content/service-media";

const maxPixels = 20_000_000;
export const storedImageLimit = 2 * 1024 * 1024;

export class ImageUploadError extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}

function identify(buffer: Buffer) {
  if (buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "jpeg";
  if (buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return "png";
  if (buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP") return "webp";
  return null;
}

export async function prepareServiceImage(request: Request) {
  const mime = serviceImageMime.find(value => value === request.headers.get("content-type"));
  if (!mime) throw new ImageUploadError(415, "Elegí un archivo JPG, PNG o WebP.");
  const declared = request.headers.get("content-length");
  if (declared && (!/^\d+$/.test(declared) || Number(declared) > serviceImageLimit)) {
    throw new ImageUploadError(413, "La imagen supera el máximo de 3 MiB.");
  }
  if (!request.body) throw new ImageUploadError(400, "No llegó ninguna imagen.");
  const reader = request.body.getReader(), chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      total += value.length;
      if (total > serviceImageLimit) {
        await reader.cancel().catch(() => {});
        throw new ImageUploadError(413, "La imagen supera el máximo de 3 MiB.");
      }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const input = Buffer.concat(chunks, total);
  const format = identify(input);
  if (!format || mime !== `image/${format}`) throw new ImageUploadError(415, "El archivo no coincide con el formato indicado.");
  try {
    const pipeline = sharp(input, { limitInputPixels: maxPixels, failOn: "warning" }).timeout({ seconds: 4 });
    const source = await pipeline.metadata();
    if (source.format !== format || !source.width || !source.height ||
        source.width * source.height > maxPixels || (source.pages ?? 1) !== 1) {
      throw new ImageUploadError(422, "Usá una imagen fija de hasta 20 megapíxeles.");
    }
    const { data, info } = await pipeline.autoOrient()
      .resize({ width: 1920, height: 1600, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
    if (data.length > storedImageLimit) throw new ImageUploadError(413, "La imagen procesada es demasiado pesada.");
    return { data: Uint8Array.from(data), width: info.width, height: info.height };
  } catch (error) {
    if (error instanceof ImageUploadError) throw error;
    throw new ImageUploadError(422, "No pudimos procesar la imagen. Verificá que el archivo no esté dañado y no supere 20 megapíxeles.");
  }
}
