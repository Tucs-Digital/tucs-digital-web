"use client";

import * as Switch from "@radix-ui/react-switch";
import gsap from "gsap";
import { Moon, Sun } from "lucide-react";
import { useEffect, useRef } from "react";
import { useSiteTheme } from "./theme-provider";

export function ThemePicker() {
  const { theme, setTheme } = useSiteTheme();
  const root = useRef<HTMLButtonElement>(null);
  const thumb = useRef<HTMLSpanElement>(null);
  const glyph = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const targets = [thumb.current, glyph.current];
    return () => gsap.killTweensOf(targets);
  }, []);

  function toggle(checked: boolean) {
    const track = root.current, knob = thumb.current, icon = glyph.current;
    if (!track || !knob || !icon) { setTheme(checked ? "light" : "dark"); return; }
    // Hold the current pose while applying the actual palette, then animate just the control.
    const distance = parseFloat(getComputedStyle(track).getPropertyValue("--theme-switch-travel"));
    const x = Number(gsap.getProperty(knob, "x"));
    gsap.set(knob, { x });
    setTheme(checked ? "light" : "dark");
    gsap.to(knob, { x: checked ? distance : 0, duration: .32, ease: "power3.out", overwrite: true, clearProps: "transform" });
    gsap.fromTo(icon, { rotate: checked ? -38 : 38, scale: .7 },
      { rotate: 0, scale: 1, duration: .36, ease: "back.out(1.7)", overwrite: true, clearProps: "transform" });
  }

  return <Switch.Root ref={root} className="theme-switch" checked={theme === "light"}
    aria-label="Tema claro" onCheckedChange={toggle} title="Cambiar entre claro y oscuro">
    <Moon size={13} className="theme-switch-track-moon" aria-hidden="true" />
    <Sun size={14} className="theme-switch-track-sun" aria-hidden="true" />
    <Switch.Thumb ref={thumb} className="theme-switch-thumb">
      <span ref={glyph} className="theme-switch-glyph">
        <Moon size={15} className="theme-switch-moon" aria-hidden="true" />
        <Sun size={16} className="theme-switch-sun" aria-hidden="true" />
      </span>
    </Switch.Thumb>
  </Switch.Root>;
}
