import { z } from "zod";
import { slugPattern, type Catalog } from "./catalogs.ts";

const text = (max: number) => z.string().trim().min(1, "Completá este campo.").max(max, `Máximo ${max} caracteres.`);
const integer = z.number({ error: "Ingresá un número." }).int("Usá un número entero.").nonnegative("El valor mínimo es cero.");
const common = {
  summary: text(2000), status: z.enum(["draft", "published", "archived"]), sortOrder: integer,
};
export const projectFields = z.strictObject({ ...common, title: text(160), featured: z.boolean() });
export const serviceFields = z.discriminatedUnion("priceMode", [
  z.strictObject({ ...common, name: text(160), priceMode: z.literal("quote"), amountMinor: z.null(), currency: z.null() }),
  z.strictObject({ ...common, name: text(160), priceMode: z.enum(["fixed", "from"]), amountMinor: integer,
    currency: z.string().regex(/^[A-Z]{3}$/, "Ingresá tres letras mayúsculas, por ejemplo ARS.") }),
]);
export type Fields = z.output<typeof projectFields> | z.output<typeof serviceFields>;
const identity = {
  slug: z.string().max(100).regex(slugPattern, "Usá minúsculas, números y guiones entre palabras."),
  version: z.string().regex(/^\d{1,12}:\d{1,9}$/).nullable(),
};
export function changeSchema(kind: Catalog) {
  return kind === "proyectos" ? z.strictObject({ ...identity, fields: projectFields })
    : z.strictObject({ ...identity, fields: serviceFields });
}
