"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function CinematicHome({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = root.current!;
    let mounted = true;
    let stop: (() => void) | undefined;
    node.dataset.motionState = "loading";
    void import("./home-motion").then(({ mountHomeMotion }) => {
      if (!mounted) return;
      stop = mountHomeMotion(node);
      node.dataset.motionState = "ready";
    }).catch((error: unknown) => {
      if (!mounted) return;
      node.dataset.motionState = "unavailable";
      console.warn("TUCS: se mantiene la vista sin motion.", error);
    });
    return () => {
      mounted = false;
      stop?.();
      node.removeAttribute("data-motion-state");
    };
  }, []);
  return <div ref={root} className="cinematic-home">{children}</div>;
}
