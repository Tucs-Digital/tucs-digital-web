import { z } from "zod";

// Deliberately not arbitrary TipTap JSON or HTML: only these nodes and marks can be published.
export function validEditorialLink(value: string) {
  if (value.length > 400 || /[\s\\\u0000-\u001f]/.test(value) || !value.startsWith("https://")) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !!url.hostname && !url.username && !url.password;
  } catch { return false; }
}

const mark = z.union([
  z.strictObject({ type: z.literal("bold") }),
  z.strictObject({ type: z.literal("italic") }),
  z.strictObject({ type: z.literal("link"), attrs: z.strictObject({ href: z.string().refine(validEditorialLink, "Usá un enlace HTTPS válido.") }) }),
]);
const inline = z.union([
  z.strictObject({ type: z.literal("text"), text: z.string().min(1).max(4000), marks: z.array(mark).max(3).optional() }),
  z.strictObject({ type: z.literal("hardBreak") }),
]);
const paragraph = z.strictObject({ type: z.literal("paragraph"), content: z.array(inline).max(160).optional() });
const listItem = z.strictObject({ type: z.literal("listItem"), content: z.array(paragraph).min(1).max(12) });
const list = z.union([
  z.strictObject({ type: z.literal("bulletList"), content: z.array(listItem).min(1).max(40) }),
  z.strictObject({ type: z.literal("orderedList"), content: z.array(listItem).min(1).max(40),
    attrs: z.strictObject({ start: z.number().int().min(1).max(1000) }).optional() }),
]);
const document = z.strictObject({ type: z.literal("doc"), content: z.array(z.union([paragraph, list])).min(1).max(80) });
export type EditorialDocument = z.output<typeof document>;
export type EditorialText = string | EditorialDocument;

type TextNode = { type?: string; text?: string; content?: TextNode[] };
export function editorialPlainText(node: string | TextNode): string {
  if (typeof node === "string") return node;
  if (node.type === "text") return node.text ?? "";
  if (node.type === "hardBreak") return "\n";
  return (node.content ?? []).map(editorialPlainText).join(node.type === "paragraph" ? "" : "\n");
}

export function editorialText(max: number) {
  const tooLong = `Máximo ${max} caracteres.`;
  return z.union([
    z.string().trim().min(1, "Completá este campo.").max(max, tooLong),
    document.refine(value => JSON.stringify(value).length <= 24_000, "Reducí la cantidad de formato o enlaces.")
      .refine(value => !!editorialPlainText(value).trim(), "Completá este campo.")
      .refine(value => editorialPlainText(value).length <= max, tooLong),
  ]);
}
