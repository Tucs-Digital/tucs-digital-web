import { ActionLink } from "./action-link";
import type { PlanFeed } from "@/lib/content/plans";

export function ServicePlans({ feed, directPrice, title = "Planes para este servicio", intro, label = "Modalidades" }: {
  feed: PlanFeed; directPrice: string; title?: string; intro?: string; label?: string;
}) {
  if (feed.state === "unavailable") return <p className="service-message">No pudimos cargar los planes. Podés consultar por el servicio.</p>;
  if (!feed.plans.length) return <p className="public-service-price service-direct-price">{directPrice}</p>;
  return <section id="planes-del-servicio" className="service-plans" aria-labelledby="service-plans-title">
    <p className="eyebrow">{label}</p>
    <h2 id="service-plans-title">{title}</h2>
    {intro && <p className="service-plan-intro">{intro}</p>}
    <ul className="service-plan-grid" role="list">
      {feed.plans.map((plan, i) => <li key={plan.id} id={`plan-${plan.id}`} className="service-plan" data-plan-id={plan.id}>
        <p className="plan-number" aria-hidden="true">{String(i + 1).padStart(2, "0")} / PLAN</p>
        <h3>{plan.title}</h3>
        <p className="public-service-price service-plan-price">{plan.price}</p>
        <p className="plan-scope">{plan.summary}</p>
        {!!plan.inclusions.length && <div><h4>Qué incluye</h4>
          <ul>{plan.inclusions.map((item, j) => <li key={j}>{item}</li>)}</ul></div>}
        {!!plan.exclusions.length && <div><h4>Qué no incluye</h4>
          <ul>{plan.exclusions.map((item, j) => <li key={j}>{item}</li>)}</ul></div>}
        <div className="plan-consult">
          <ActionLink href={`/?plan=${plan.id}#brief`} prefetch={false}
            label={`Consultar por este plan: ${plan.title}`}>Consultar por este plan</ActionLink>
        </div>
      </li>)}
    </ul>
  </section>;
}
