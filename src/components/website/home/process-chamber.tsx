import type { HomeSection } from "@/lib/content/home";
import { FeatureIcon } from "./primitives";

export function ProcessChamber({ steps }: { steps: HomeSection<"process">["content"]["steps"] }) {
  return <div className="process-sequence">
    <div className="process-rail" aria-hidden="true"><i /></div>
    <div className="process-space" aria-hidden="true">
      <div className="process-camera">
        <div className="process-grid" />
        <div className="process-architecture">
          <i className="process-gate process-gate-near" />
          <i className="process-gate process-gate-mid" />
          <i className="process-gate process-gate-far" />
        </div>
        <div className="process-scale">{steps.map(step => <span key={step.id} />)}</div>
      </div>
      <svg className="process-map" viewBox="0 0 800 480" preserveAspectRatio="none" fill="none">
        <path className="process-course" d={trajectory} />
        <path className="process-draw" d={trajectory} />
        <circle className="process-traveller" cx="0" cy="284" r="5" />
        <g className="process-forks">
          <path pathLength="1" d="M520 373C440 373 380 425 252 425" />
          <path pathLength="1" d="M520 373V425" />
          <path pathLength="1" d="M520 373C600 373 632 425 732 425" />
        </g>
      </svg>
      <div className="process-outlook"><i /><i /><i /></div>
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

const trajectory = "M0 284H72C165 284 123 380 231 380S368 307 408 328S467 373 520 373";
