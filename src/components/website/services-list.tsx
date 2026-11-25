import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { FeatureIcon } from "./home/primitives";
import type { ServiceFeed } from "@/lib/content/services";
import type { PlanFeed, PublishedPlan } from "@/lib/content/plans";

export function ServiceMessage({ unavailable, home = false }: { unavailable: boolean; home?: boolean }) {
  return <p className="service-message">{unavailable ? "No pudimos cargar los servicios. Volvé a intentar en unos minutos."
    : home ? "Por ahora no hay servicios destacados." : "Todavía no hay servicios publicados."}</p>;
}

export function ServicesList({ feed, home = false, plans }: { feed: ServiceFeed; home?: boolean; plans?: PlanFeed }) {
  if (feed.state === "unavailable" || !feed.services.length) return <ServiceMessage unavailable={feed.state === "unavailable"} home={home} />;
  const byService = new Map<string, PublishedPlan[]>();
  for (const plan of plans?.plans ?? []) {
    const group = byService.get(plan.serviceSlug) ?? [];
    group.push(plan);
    byService.set(plan.serviceSlug, group);
  }
  return <ul className={home ? "feature-grid" : "public-service-list"} aria-label="Áreas de trabajo">
    {feed.services.map(({ id, icon, title, text, price }) => {
      const group = byService.get(id) ?? [];
      return <li key={id} className={home ? "surface feature-card" : "public-service-card"} data-service-id={id}>
        <FeatureIcon icon={icon} /><h3>{title}</h3><p className={home ? "service-summary" : undefined}>{text}</p>
        {!home && plans?.state !== "unavailable" && <p className="public-service-price">
          {group.length === 0 ? price : group.length === 1 ? group[0].price : `${group.length} planes disponibles`}
        </p>}
        <Link href={`/servicios/${id}`} prefetch={false} className="service-card-cta" data-cta="soft" aria-label={`Ver servicio: ${title}`}>
          Ver servicio <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </li>;
    })}
  </ul>;
}
