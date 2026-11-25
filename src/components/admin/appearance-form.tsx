"use client";

import { useEffect, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Moon, Rocket, Sun } from "lucide-react";
import { SelectField } from "@/components/ui/form-controls";
import { siteTheme, type SiteTheme } from "@/lib/content/site-appearance";
import { EditorSection } from "./editor-frame";
import { useEditorFeedback } from "./editor-feedback";

const options = [{ value: "light", label: "Claro" }, { value: "dark", label: "Oscuro" }];
export function AppearanceForm({ theme, version }: { theme: SiteTheme; version: string | null }) {
  const [choice, setChoice] = useState(theme);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [refreshing, startTransition] = useTransition();
  const { setUnsaved, notify } = useEditorFeedback();
  const router = useRouter();
  const busy = submitting || refreshing;
  useEffect(() => () => setUnsaved(false), [setUnsaved]);

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || choice === theme) return;
    setError("");
    setSubmitting(true);
    try {
      const response = await fetch("/api/admin/apariencia", { method: "POST", redirect: "error", credentials: "same-origin",
        headers: { "Content-Type": "application/json" }, body: JSON.stringify({ theme: choice, version }) });
      if (response.status !== 204) {
        const result = await response.json().catch(() => null);
        setError(result?.error ?? "No se pudo publicar el tema.");
        return;
      }
      setUnsaved(false);
      notify("Tema publicado.");
      startTransition(() => router.refresh());
    } catch { setError("No se pudo confirmar el cambio. Revisá la conexión."); }
    finally { setSubmitting(false); }
  }
  return <form className="cms-appearance-form" aria-busy={busy} onSubmit={event => void publish(event)}>
    <EditorSection title="Tema predeterminado del sitio" hint="Se aplica al público que todavía no eligió un tema. No cambia el aspecto de este panel.">
      <fieldset className="cms-field" disabled={busy}>
        <legend className="sr-only">Configuración del tema</legend>
        <SelectField label="Tema inicial" value={choice} options={options} onValueChange={value => {
          const next = siteTheme.parse(value);
          setChoice(next);
          setUnsaved(next !== theme);
        }} />
      </fieldset>
      <div className="cms-theme-sample" data-theme={choice}>
        {choice === "light" ? <Sun size={19} aria-hidden="true" /> : <Moon size={19} aria-hidden="true" />}
        <strong>Vista previa · {choice === "light" ? "Claro" : "Oscuro"}</strong>
      </div>
      <p className="cms-editor-side-note">Tema publicado: {theme === "light" ? "Claro" : "Oscuro"}</p>
      {error && <p role="alert" className="cms-error">{error}</p>}
      <button type="submit" className="cms-action-primary" disabled={busy || choice === theme}>
        <Rocket size={16} aria-hidden="true" />Publicar tema
      </button>
    </EditorSection>
  </form>;
}
