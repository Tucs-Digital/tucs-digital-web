"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { minorToInput, parsePriceInput, priceLabel } from "@/lib/content/prices";

type Price = Parameters<typeof priceLabel>[0];

export function usePriceFields(initial: Price | undefined, units: "major" | "minor") {
  const [mode, setMode] = useState(initial?.priceMode ?? "quote");
  const [currency, setCurrency] = useState(initial?.currency ?? "");
  const [amount, setAmount] = useState(initial && initial.priceMode !== "quote" ?
    units === "major" ? minorToInput(initial.amountMinor, initial.currency) : String(initial.amountMinor) : "");
  const code = currency.trim().toUpperCase();
  const minor = units === "major" ? parsePriceInput(amount, code) :
    /^\d+$/.test(amount) && Number.isSafeInteger(Number(amount)) ? Number(amount) : null;
  const value = mode === "quote" ?
    { priceMode: mode, currency: null, amountMinor: null } : { priceMode: mode, currency: code, amountMinor: minor };
  const preview = mode === "quote" ? "A cotizar" : minor !== null && /^[A-Z]{3}$/.test(code) ?
    priceLabel({ priceMode: mode, currency: code, amountMinor: minor }) : "Completá el importe y la moneda";
  return { mode, setMode, currency, setCurrency, amount, setAmount, units, value, preview };
}

export function PriceFields({ price }: { price: ReturnType<typeof usePriceFields> }) {
  return <>
    <label>Modalidad de precio<select className="cms-input" name="priceMode" value={price.mode}
      onChange={event => price.setMode(event.target.value as Price["priceMode"])}>
      <option value="quote">A cotizar</option><option value="fixed">Precio fijo</option><option value="from">Desde</option>
    </select></label>
    {price.mode !== "quote" && <div className="cms-fields">
      <label>{price.units === "minor" ? "Importe en unidades menores" : "Importe"}
        <Input name="amount" inputMode={price.units === "major" ? "decimal" : "numeric"} maxLength={22} required
          pattern={price.units === "minor" ? "[0-9]+" : undefined} value={price.amount} onChange={event => price.setAmount(event.target.value)} />
        <small>{price.units === "minor" ? "Para ARS, ingresá el valor en centavos." : "Ingresá el valor en la moneda, sin separar los miles."}</small>
      </label>
      <label>Moneda (ISO)<Input name="currency" required pattern="[A-Za-z]{3}" maxLength={3} placeholder="ARS"
        value={price.currency} onChange={event => price.setCurrency(event.target.value.toUpperCase())} /></label>
    </div>}
  </>;
}
