import { ActionContent, ActionLink } from "./action-link";
import type { PlanFeed } from "@/lib/content/plans";
import type { ServicePageCopy } from "@/lib/content/service-page";

export function ServicePlans({ feed, directPrice, title, intro, label, included, excluded, contact, contactHref, options, recommendedPlan, recommendedLabel }: {
  feed: PlanFeed; directPrice: string; title: string; intro: string; label: string; included: string; excluded: string; contact: string; contactHref: string;
  options?: ServicePageCopy["plans"]["options"];
  recommendedPlan?: string; recommendedLabel?: string;
}) {
  if (feed.state === "unavailable") return <p className="service-message">No pudimos cargar los planes. Podés consultar por el servicio.</p>;
  if (!feed.plans.length && !options?.length) return <p className="public-service-price service-direct-price" data-service-section="plans">{directPrice}</p>;
  return <section id="planes-del-servicio" className="service-plans" aria-labelledby="service-plans-title" data-service-section="plans">
    {label && <p className="eyebrow">{label}</p>}
    <h2 id="service-plans-title">{title}</h2>
    {intro && <p className="service-plan-intro">{intro}</p>}
    {!feed.plans.length && <p className="public-service-price service-direct-price">{directPrice}</p>}
    <ul className="service-plan-grid" data-plan-count={Math.min(feed.plans.length || options?.length || 0, 3)} role="list">
      {feed.plans.length ? feed.plans.map(plan => <li key={plan.id} id={`plan-${plan.id}`} className="service-plan" data-plan-id={plan.id}
        data-recommended={recommendedPlan === plan.id || undefined}>
        <div className="service-plan-heading"><h3>{plan.title}</h3>
          {recommendedPlan === plan.id && <span className="service-plan-badge">{recommendedLabel || "Recomendado"}</span>}
        </div>
        <p className="public-service-price service-plan-price">{plan.price}</p>
        <p className="plan-scope">{plan.summary}</p>
        {!!plan.inclusions.length && <div>{included && <h4>{included}</h4>}
          <ul>{plan.inclusions.map((item, j) => <li key={j}>{item}</li>)}</ul></div>}
        {!!plan.exclusions.length && <div>{excluded && <h4>{excluded}</h4>}
          <ul>{plan.exclusions.map((item, j) => <li key={j}>{item}</li>)}</ul></div>}
        {contact && <div className="plan-consult">
          {contactHref ? <a href={contactHref} className="action action-solid" aria-label={`${contact}: ${plan.title}`} data-cta="soft">
            <ActionContent>{contact}</ActionContent>
          </a> : <ActionLink href={`/?plan=${plan.id}#brief`} prefetch={false}
            label={`${contact}: ${plan.title}`}>{contact}</ActionLink>}
        </div>}
      </li>) : options?.map(({ title: optionTitle, text }, i) => <li key={i} className="service-plan">
        <h3>{optionTitle}</h3><p className="plan-scope">{text}</p>
      </li>)}
    </ul>
  </section>;
}
