import type { HomeSection } from "@/lib/content/home";

export function TechnologyLab({ tools }: { tools: HomeSection<"technology">["content"]["tools"] }) {
  return <div className="tech-lab">
    <div className="tech-bench">
      <div className="tech-volume" aria-hidden="true">
        <div className="tech-light" />
        <div className="tech-grid" />
        <svg className="tech-map" viewBox="0 0 700 440" fill="none">
          <ellipse cx="350" cy="230" rx="312" ry="150" />
          <ellipse cx="350" cy="230" rx="282" ry="119" strokeDasharray="2 7" />
          <ellipse cx="350" cy="230" rx="194" ry="69" />
          <path d="M38 230H662 M350 80V380 M103 140L597 320 M103 320L597 140" strokeDasharray="3 8" />
          <path className="tech-signal" pathLength="1" d="M55 269C6 169 198 78 350 80C522 82 664 128 662 230C660 315 502 379 350 380C208 382 95 342 55 269Z" />
          <circle cx="38" cy="230" r="4" /><circle cx="350" cy="80" r="4" /><circle cx="662" cy="230" r="4" />
        </svg>
      </div>
      <ul className="tool-list tech-fleet">{tools.map((tool, i) => (
        <li className="tech-node" key={tool.name}>
          <div className="tech-face">
            <span className="tech-node-id" aria-hidden="true">0{i + 1} / 0{tools.length}</span>
            <span aria-hidden="true" className="tool-mark">{tool.mark}</span>
            <div><strong>{tool.name}</strong><small>{tool.use}</small></div>
          </div>
        </li>
      ))}</ul>
    </div>
    <div className="tech-console" aria-hidden="true">
      <span className="tech-counter">01 / 0{tools.length}</span>
      <div className="tech-track"><i /></div>
      <div className="tech-ticks">{tools.map(tool => <i key={tool.name} />)}</div>
    </div>
  </div>;
}

export function TechnologyHandoff() {
  return <svg className="tech-handoff" viewBox="0 0 1000 1000" preserveAspectRatio="none" fill="none" aria-hidden="true">
    <path pathLength="1" vectorEffect="non-scaling-stroke" />
  </svg>;
}
