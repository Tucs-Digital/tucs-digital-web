"use client";

import { Download } from "lucide-react";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import { useBriefSelection } from "./brief-selection";

const subscribe = () => () => {};
const client = () => true;
const server = () => false;

export function Brief({ options }: { options: { id: string; title: string }[] }) {
  const { area, select } = useBriefSelection();
  const interactive = useSyncExternalStore(subscribe, client, server);
  const [status, setStatus] = useState("");
  function download(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const select = event.currentTarget.elements.namedItem("servicio") as HTMLSelectElement;
    const file = new Blob([`TUCS Digital · Brief de proyecto\n\nÁrea: ${select.selectedOptions[0].text}\n\nObjetivo:\n${String(data.get("objetivo")).trim()}\n`], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "tucs-brief.txt";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus("Brief preparado para descargar. No se envió ninguna consulta.");
  }
  return (
    <form className="brief surface" id="brief" aria-label="Brief de proyecto" onSubmit={download}>
      <p className="micro">BRIEF DE PROYECTO</p>
      <label htmlFor="brief-area">¿Qué necesitás?</label>
      <select id="brief-area" name="servicio" value={area} onChange={(e) => { select(e.target.value); setStatus(""); }}>
        <option value="">Todavía no lo sé</option>
        {options.map((s) => <option value={s.id} key={s.id}>{s.title}</option>)}
      </select>
      <label htmlFor="brief-goal">Objetivo del proyecto</label>
      <textarea id="brief-goal" name="objetivo" required maxLength={2000} rows={3}
        placeholder="¿Qué debería poder hacer una persona en tu sitio?" onChange={() => setStatus("")} />
      <button className="action action-solid" type="submit" disabled={!interactive}>Descargar brief <Download size={16} aria-hidden="true" /></button>
      <noscript>Activá JavaScript para descargar el archivo local.</noscript>
      <p role="status">{status || "Archivo local · Sin envío de datos"}</p>
    </form>
  );
}
