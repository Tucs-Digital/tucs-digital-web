import { Accessibility, Bolt, CodeXml, Compass, Layers3, PenTool, Rocket, Route, ShieldCheck, ShoppingBag } from "lucide-react";
import type { Feature, Glyph, SectionCopy } from "@/lib/content/home";

const glyphs = { web: CodeXml, cart: ShoppingBag, layers: Layers3, bolt: Bolt, strategy: Compass,
  pen: PenTool, launch: Rocket, shield: ShieldCheck, access: Accessibility, route: Route } satisfies Record<Glyph, typeof CodeXml>;

export function FeatureIcon({ icon }: { icon: Glyph }) {
  const Symbol = glyphs[icon];
  return <Symbol className="feature-icon" size={25} strokeWidth={1.4} aria-hidden="true" />;
}

export function SectionHeading({ id, index, content }: { id: string; index: number; content: SectionCopy }) {
  return (
    <div className="section-heading">
      <p className="kicker"><span aria-hidden="true">{String(index).padStart(2, "0")}</span>{content.label}</p>
      <h2 id={`${id}-title`}>{content.title} <em>{content.accent}</em></h2>
      {content.text && <p className="section-description">{content.text}</p>}
    </div>
  );
}

export function FeatureCards({ cards }: { cards: Feature[] }) {
  return <ul className="feature-grid">{cards.map((card) => (
    <li key={card.id} className="surface feature-card" data-motion-target="card">
      <FeatureIcon icon={card.icon} /><h3>{card.title}</h3><p>{card.text}</p>
    </li>
  ))}</ul>;
}
