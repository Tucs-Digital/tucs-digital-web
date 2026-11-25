import type { Feature } from "@/lib/content/home";
import { FeatureIcon } from "./primitives";

export function DecisionTriptych({ cards }: { cards: Feature[] }) {
  return <div className="decision-stage">
    <div className="decision-light-frame" aria-hidden="true"><div className="decision-light" /></div>
    <svg className="decision-threads" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">
      {cards.map(card => <path key={card.id} pathLength="1" vectorEffect="non-scaling-stroke" />)}
    </svg>
    <ul className="decision-planes">
      {cards.map((card, i) => (
        <li className="decision-plane" key={card.id}>
          <div className="decision-face">
            <div className="decision-index"><FeatureIcon icon={card.icon} /><span aria-hidden="true">0{i + 1} / 0{cards.length}</span></div>
            <div className="decision-copy"><h3>{card.title}</h3><p>{card.text}</p></div>
            <i className="decision-edge" aria-hidden="true" />
          </div>
        </li>
      ))}
    </ul>
    <div className="decision-outro" aria-hidden="true"><i /><i /><i /></div>
  </div>;
}
