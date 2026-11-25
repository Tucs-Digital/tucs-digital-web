import { useId } from "react";

const bodies = [
  {
    side: "left",
    shell: "M336 39 C240 66 144 21 76 59 C25 99 61 214 48 292 C30 386 45 422 101 436 C185 456 280 452 337 448 L328 237 Z",
    face: "M335 44 C242 74 151 32 88 66 C45 102 78 215 63 302 C51 382 62 404 103 423 C151 445 273 443 337 438 L327 237 Z",
    cut: "M327 389 C282 388 250 353 250 309 L250 209 C178 209 116 171 107 108 C198 101 288 140 320 247 L325 222 L343 219 L345 390 Z",
    rim: "M326 389 C282 388 250 353 250 309 L250 209 C178 209 116 171 107 108 C198 101 288 140 320 247",
  },
  {
    side: "right",
    shell: "M307 39 C424 27 502 3 579 20 C630 30 626 84 608 145 C592 200 587 246 608 323 C633 410 606 448 542 467 C457 490 367 479 303 446 L313 237 Z",
    face: "M308 44 C423 37 505 12 573 27 C615 38 608 81 591 145 C575 207 568 251 581 332 C599 404 574 434 517 452 C444 474 366 460 304 439 L313 237 Z",
    cut: "M313 389 C358 388 390 353 390 309 L390 209 C466 209 527 164 535 106 C442 103 350 140 320 247 L315 222 L297 219 L295 390 Z",
    rim: "M314 389 C358 388 390 353 390 309 L390 209 C466 209 527 164 535 106 C442 103 350 140 320 247",
  },
] as const;

function CarvedBody({ body }: { body: (typeof bodies)[number] }) {
  const id = useId();
  const left = body.side === "left";
  return <svg className={`studio-body studio-body-${body.side}`} viewBox="0 0 640 490">
    <defs>
      <mask id={`${id}-cut`} maskUnits="userSpaceOnUse" x="0" y="0" width="640" height="490">
        <path fill="#fff" d={body.shell} />
        <path fill="#000" d={body.cut} />
      </mask>
      <radialGradient id={`${id}-metal`} cx={left ? ".84" : ".08"} cy={left ? ".26" : ".68"} r=".82">
        <stop stopColor={left ? "var(--studio-metal-1a)" : "var(--studio-metal-1b)"} />
        <stop offset=".35" stopColor={left ? "var(--studio-metal-2a)" : "var(--studio-metal-2b)"} />
        <stop offset=".74" stopColor="var(--studio-metal-3)" />
        <stop offset="1" stopColor="var(--studio-metal-4)" />
      </radialGradient>
      <linearGradient id={`${id}-shell`} x1={left ? "0" : "1"} x2={left ? "1" : "0"} y1="0" y2="1">
        <stop stopColor="var(--studio-shell-1)" /><stop offset=".43" stopColor="var(--studio-shell-2)" />
        <stop offset=".76" stopColor="var(--studio-shell-3)" /><stop offset="1" stopColor="var(--studio-shell-4)" />
      </linearGradient>
      <linearGradient id={`${id}-cutlight`} x1="100" x2="545" y1={left ? "129" : "336"} y2={left ? "365" : "100"} gradientUnits="userSpaceOnUse">
        <stop stopColor="var(--studio-rim-1)" /><stop offset=".26" stopColor="var(--studio-rim-2)" />
        <stop offset=".5" stopColor="var(--studio-rim-3)" /><stop offset=".74" stopColor="var(--studio-rim-4)" />
        <stop offset="1" stopColor="var(--studio-rim-5)" />
      </linearGradient>
      <radialGradient id={`${id}-wash`} cx={left ? ".36" : ".65"} cy={left ? ".38" : ".57"} r={left ? ".26" : ".24"} gradientTransform={left ? "rotate(28 .36 .38) translate(0 -.25) scale(1 1.66)" : "rotate(-30 .65 .57) translate(0 -.32) scale(1 1.56)"}>
        <stop stopColor={left ? "var(--studio-wash-1)" : "var(--studio-wash-2)"} stopOpacity=".55" />
        <stop offset="1" stopColor="var(--studio-wash-edge)" stopOpacity="0" />
      </radialGradient>
    </defs>
    <g mask={`url(#${id}-cut)`}>
      <path d={body.shell} fill={`url(#${id}-shell)`} />
      <path d={body.face} fill={`url(#${id}-metal)`} />
      <path className="studio-grazing-light" d={body.shell} fill={`url(#${id}-wash)`} />
      <path d={body.rim} fill="none" stroke={`url(#${id}-cutlight)`} strokeWidth="8" opacity=".32" />
      <path d={body.rim} fill="none" stroke={`url(#${id}-cutlight)`} strokeWidth="2" opacity=".83" />
    </g>
  </svg>;
}

export function StudioArchitecture() {
  return <div className="studio-architecture" aria-hidden="true">
    <div className="studio-ambient" />
    <div className="studio-sculpture-drift">
      <div className="studio-camera">
        <div className="studio-volume">{bodies.map(body => <CarvedBody key={body.side} body={body} />)}</div>
      </div>
    </div>
  </div>;
}
