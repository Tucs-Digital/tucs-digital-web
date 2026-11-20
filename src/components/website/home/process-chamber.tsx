import type { HomeSection } from "@/lib/content/home";
import { FeatureIcon } from "./primitives";

export function ProcessChamber({ steps }: { steps: HomeSection<"process">["content"]["steps"] }) {
  return <div className="process-sequence">
    <div className="process-rail" aria-hidden="true"><i /></div>
    <div className="process-space" aria-hidden="true">
      <div className="process-camera">
        <div className="process-grid" />
        <div className="process-rings"><i /><i /><i /></div>
      </div>
      <svg className="process-map" viewBox="0 0 800 480" preserveAspectRatio="none" fill="none">
        <path className="process-course" d="M0 284H67C151 284 125 367 214 377S352 351 370 393S477 437 535 390S617 322 670 348S735 408 756 409" />
        <path className="process-draw" d="M0 284H67C151 284 125 367 214 377S352 351 370 393S477 437 535 390S617 322 670 348S735 408 756 409" />
        <circle className="process-traveller" cx="0" cy="284" r="5" />
        <g className="process-forks">
          <path pathLength="1" d="M756 409Q756 450 565 478" />
          <path pathLength="1" d="M756 409Q756 455 683 478" />
          <path pathLength="1" d="M756 409Q777 441 789 478" />
        </g>
      </svg>
      <i className="process-entry-node" />
    </div>
    <ol className="process-track">{steps.map((step, i) => (
      <li key={step.id} data-motion-target="step">
        <div className="process-face">
          <FeatureIcon icon={step.icon} />
          <h3><span>0{i + 1}.</span> <b>{step.title}</b></h3><p>{step.text}</p>
        </div>
      </li>
    ))}</ol>
    <div className="process-meter" aria-hidden="true">
      <span>01 / 0{steps.length}</span><div><i /></div>
      <div className="process-pips">{steps.map(step => <i key={step.id} />)}</div>
    </div>
  </div>;
}
