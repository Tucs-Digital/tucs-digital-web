"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";

const Context = createContext<{ area: string; select: (area: string) => void } | null>(null);

export function BriefSelection({ children }: { children: ReactNode }) {
  const [area, select] = useState("");
  return <Context.Provider value={{ area, select }}>{children}</Context.Provider>;
}

export function useBriefSelection() {
  const selection = useContext(Context);
  if (!selection) throw new Error("Brief requiere BriefSelection.");
  return selection;
}

export function PlanLink({ service, title }: { service: string; title: string }) {
  const { select } = useBriefSelection();
  return <a href="#brief" className="plan-link" onClick={() => select(service)}>Preparar brief
    <span className="sr-only"> de {title}</span><ArrowUpRight size={15} aria-hidden="true" /></a>;
}
