"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import type { BriefPlan } from "@/lib/content/plans";

const Context = createContext<{ area: string; select: (area: string) => void; plan: BriefPlan | null;
  selectPlan: (plan: BriefPlan | null) => void } | null>(null);

export function BriefSelection({ initialPlan, children }: { initialPlan: BriefPlan | null; children: ReactNode }) {
  const [area, setArea] = useState<string>(initialPlan?.area ?? "");
  const [plan, setPlan] = useState(initialPlan);
  const select = (area: string) => { setArea(area); if (plan?.area && plan.area !== area) setPlan(null); };
  const selectPlan = (next: BriefPlan | null) => { setPlan(next); if (next?.area) setArea(next.area); };
  return <Context.Provider value={{ area, select, plan, selectPlan }}>{children}</Context.Provider>;
}

export function useBriefSelection() {
  const selection = useContext(Context);
  if (!selection) throw new Error("Brief requiere BriefSelection.");
  return selection;
}

export function PlanLink({ plan }: { plan: BriefPlan }) {
  const { selectPlan } = useBriefSelection();
  return <a href="#brief" className="plan-link" data-cta="soft" onClick={() => selectPlan(plan)}>Preparar brief
    <span className="sr-only"> de {plan.title}</span><ArrowUpRight size={15} aria-hidden="true" /></a>;
}
