"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import type { ZodType } from "zod";
import { catalogs, type Catalog, type CatalogStatus } from "@/lib/cms/catalogs";
import { useEditorFeedback } from "./editor-feedback";

export type EditorEntry<T> = {
  slug: string; version: string; fields: T; canPublish: boolean; status: CatalogStatus; publishedTitle: string | null;
};
type EntryState = Omit<EditorEntry<never>, "fields">;
type Action = "save" | "publish" | "archive";
const receipts: Record<Catalog, Record<Action, string>> = {
  proyectos: { save: "Borrador guardado.", publish: "Proyecto publicado.", archive: "Proyecto archivado." },
  servicios: { save: "Borrador guardado.", publish: "Servicio publicado.", archive: "Servicio archivado." },
  planes: { save: "Borrador guardado.", publish: "Plan publicado.", archive: "Plan archivado." },
};

export function useCatalogEditor({ kind, entry, schema, initialTitle = "", initialSummary = "", fixedSlug, endpoint, messages }: {
  kind: Catalog; entry?: EntryState; schema: ZodType; initialTitle?: string; initialSummary?: string; fixedSlug?: string;
  endpoint?: string; messages?: Partial<Record<Action, string>>;
}) {
  const router = useRouter();
  const { setUnsaved, notify } = useEditorFeedback();
  const [title, setTitle] = useState(initialTitle);
  const [summary, setSummary] = useState(initialSummary);
  const [slug, setSlug] = useState(entry?.slug ?? fixedSlug ?? "");
  const [customSlug, setCustomSlug] = useState(!!entry || !!fixedSlug);
  const [submitting, setSubmitting] = useState(false);
  const [refreshing, startTransition] = useTransition();
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState("");
  const busy = submitting || refreshing;

  useEffect(() => () => setUnsaved(false), [setUnsaved]);

  function editTitle(value: string) {
    setTitle(value);
    if (!customSlug) setSlug(value.normalize("NFD").replace(/\p{M}/gu, "")
      .toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 100).replace(/^-|-$/g, ""));
  }

  function editSlug(value: string) {
    setCustomSlug(true);
    setSlug(value);
  }

  function markDirty() {
    setDirty(true);
    setUnsaved(true);
  }

  async function change(action: Action, fields?: unknown) {
    if (busy) return;
    setError("");
    const common = { slug, version: entry?.version ?? null, action };
    const parsed = schema.safeParse(action === "save" ? { ...common, fields } : common);
    if (!parsed.success) { setError(parsed.error.issues[0].message); return; }
    setSubmitting(true);
    try {
      const response = await fetch(endpoint ?? `/api/admin/catalog/${kind}`, {
        method: "POST", credentials: "same-origin", redirect: "error",
        headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data),
      });
      if (response.status !== 204) {
        const result = await response.json().catch(() => null);
        setError(response.status === 401 ? "La sesión venció. Volvé a iniciar sesión antes de guardar." :
          typeof result?.error === "string" ? result.error : "No se pudo aplicar el cambio.");
        return;
      }
      setDirty(false);
      setUnsaved(false);
      notify(messages?.[action] ?? receipts[kind][action]);
      startTransition(() => {
        if (!entry && !fixedSlug) router.replace(`${catalogs[kind].path}/editar/${slug}`);
        else router.refresh();
      });
    } catch {
      setError("No se pudo confirmar el cambio. Revisá la conexión y el catálogo antes de reintentar.");
    } finally {
      setSubmitting(false);
    }
  }

  return { kind, entry, title, summary, slug, editTitle, setSummary, editSlug, markDirty, change, setError, error, dirty, busy };
}

export type EditorController = ReturnType<typeof useCatalogEditor>;
