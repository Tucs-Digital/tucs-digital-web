"use client";

import { Plus, Trash2 } from "lucide-react";
import { useId, useState } from "react";
import { Input } from "@/components/ui/input";

export function EditorListField({ label, addLabel, values, onChange }: {
  label: string; addLabel: string; values: readonly string[]; onChange: (next: string[]) => void;
}) {
  const id = useId();
  const [rows, setRows] = useState(() => values.map((value, i) => ({ key: String(i), value })));
  function update(next: typeof rows) {
    setRows(next);
    onChange(next.map(row => row.value));
  }
  return <div className="cms-field cms-list-field" role="group" aria-labelledby={`${id}-label`}>
    <span className="cms-field-label" id={`${id}-label`}>{label}</span>
    <small>{rows.length ? `${rows.length} de 8` : "Sin elementos todavía."}</small>
    {rows.map((row, i) => <div className="cms-list-field-row" key={row.key}>
      <Input aria-label={`${label} ${i + 1}`} maxLength={180} value={row.value}
        onChange={event => update(rows.map(item => item === row ? { ...row, value: event.target.value } : item))} />
      <button type="button" className="cms-icon-button" aria-label={`Quitar ${label.toLowerCase()} ${i + 1}`}
        onClick={() => update(rows.filter(item => item !== row))}><Trash2 size={16} aria-hidden="true" /></button>
    </div>)}
    <button type="button" className="cms-action-secondary" disabled={rows.length >= 8}
      onClick={() => update([...rows, { key: crypto.randomUUID(), value: "" }])}><Plus size={15} aria-hidden="true" />{addLabel}</button>
  </div>;
}
