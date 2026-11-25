import type { BriefArea } from "./service-defaults";

export type PublishedPlan = {
  id: string; serviceSlug: string; title: string; summary: string; price: string;
  inclusions: readonly string[]; exclusions: readonly string[];
};
export type PlanFeed = { state: "ready"; plans: readonly PublishedPlan[] } | { state: "unavailable"; plans: readonly [] };
export type BriefPlan = { id: string; title: string; service: string; area?: BriefArea };
