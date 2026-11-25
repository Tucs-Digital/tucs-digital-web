"use client";

import { ArrowUpRight, Check, Download } from "lucide-react";
import { useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { useBriefSelection } from "./brief-selection";
import { ActionContent } from "../action-link";
import { FeatureIcon } from "./primitives";
import type { Glyph } from "@/lib/content/home";

const subscribe = () => () => {};
const client = () => true;
const server = () => false;

export function Brief({ options }: { options: { id: string; title: string; icon: Glyph }[] }) {
  const { area, select, plan, selectPlan } = useBriefSelection();
  const interactive = useSyncExternalStore(subscribe, client, server);
  const [status, setStatus] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const ref = useRef<HTMLFormElement>(null);
  function download() {
    const form = ref.current;
    if (!form) return;
    const data = new FormData(form);
    const description = form.elements.namedItem("objetivo") as HTMLTextAreaElement;
    if (!description.reportValidity()) return;
    const heading = [
      ["Nombre", data.get("nombre")], ["Correo", data.get("correo")],
      ["Empresa o marca", data.get("empresa")], ["Área", options.find(item => item.id === area)?.title],
      ["Plan de referencia", plan?.title],
    ].filter(([, value]) => typeof value === "string" && value.trim()).map(([label, value]) => `${label}: ${value}`);
    const file = new Blob([`Tucs Digital · Brief de proyecto\n\n${heading.join("\n")}\n\nObjetivo:\n${String(data.get("objetivo")).trim()}\n`], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "tucs-brief.txt";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus("Resumen preparado para descargar. Esta acción no envía datos.");
  }
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending" || state === "sent") return;
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setState("sending");
    setStatus("Enviando tu proyecto…");
    try {
      const response = await fetch("/api/contact", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data), signal: AbortSignal.timeout(13000),
      });
      const result = await response.json();
      if (!response.ok || result.sent !== true) {
        setState("error");
        setStatus(typeof result.message === "string" ? result.message : "No pudimos enviar tu proyecto. Intentá de nuevo.");
        return;
      }
      setState("sent");
      setStatus("Tu proyecto fue enviado a Tucs Digital.");
    } catch {
      setState("error");
      setStatus("No pudimos confirmar el envío. Podés descargar el resumen.");
    }
  }
  const reset = () => {
    if (state === "sending") return;
    setState("idle"); setStatus("");
  };
  return (
    <form ref={ref} className="brief project-form" id="brief" aria-label="Brief de proyecto" onSubmit={send} onChange={reset}>
      <div className="project-form-caption"><p className="micro">BRIEF DE PROYECTO</p><span>* Campos obligatorios</span></div>
      {plan && <div className="brief-plan">
        <p aria-live="polite"><strong>Plan de referencia:</strong> {plan.title} · {plan.service}</p>
        <button type="button" data-cta="soft" disabled={!interactive} onClick={() => {
          selectPlan(null);
          const form = ref.current;
          (form?.querySelector<HTMLInputElement>("[name=servicio]:checked") ?? form?.querySelector<HTMLInputElement>("[name=servicio]"))?.focus();
        }}>Quitar plan</button>
      </div>}
      <div className="project-fields">
        <label>Nombre *<input name="nombre" autoComplete="name" required minLength={2} maxLength={100} placeholder="Tu nombre" /></label>
        <label>Correo electrónico *<input type="email" name="correo" autoComplete="email" required maxLength={254} placeholder="Tu correo" /></label>
      </div>
      <fieldset className="project-types">
        <legend>Tipo de proyecto *</legend>
        <div className="project-options">
          {options.map(item => <label key={item.id}>
            <input className="sr-only" type="radio" name="servicio" value={item.id} required checked={area === item.id}
              onChange={() => select(item.id)} />
            <span className="project-option"><FeatureIcon icon={item.icon} />{item.title}<Check className="project-check" size={14} aria-hidden="true" /></span>
          </label>)}
        </div>
      </fieldset>
      <label>Descripción del proyecto *
        <textarea id="brief-goal" name="objetivo" required minLength={12} maxLength={2000} rows={3}
          placeholder="¿Qué necesitás resolver o construir?" />
      </label>
      <label className="project-company">Empresa o marca <span>· opcional</span>
        <input name="empresa" autoComplete="organization" maxLength={120} placeholder="Nombre de tu empresa o marca" />
      </label>
      <div hidden><label>Sitio web<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="project-actions">
        <button className="action action-solid" type="submit" data-cta="magnetic" disabled={!interactive || state === "sending" || state === "sent"}>
          <ActionContent icon={<ArrowUpRight size={18} aria-hidden="true" />}>
            {state === "sending" ? "Enviando…" : state === "sent" ? "Proyecto enviado" : "Enviar mi proyecto"}
          </ActionContent>
        </button>
        <button type="button" className="project-download" data-cta="soft" disabled={!interactive} onClick={download}>
          <Download size={15} aria-hidden="true" /> Descargar resumen
        </button>
      </div>
      <noscript>Activá JavaScript para enviar tu proyecto o descargar el resumen.</noscript>
      <p role="status" data-state={state}>{status}</p>
    </form>
  );
}
