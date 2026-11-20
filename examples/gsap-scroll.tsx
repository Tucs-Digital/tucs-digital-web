"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);
export default function StaggerReveal({ children }: { children: React.ReactNode }) {
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(!root.current)return; const ctx=gsap.context(()=>{
  gsap.fromTo("[data-reveal]",{opacity:0,y:70,filter:"blur(12px)"},{opacity:1,y:0,filter:"blur(0px)",stagger:.13,duration:1,ease:"power3.out",scrollTrigger:{trigger:root.current,start:"top 80%",once:true}});
 },root);return()=>ctx.revert()},[]);
 return <div ref={root}>{children}</div>;
}
// Usage: <StaggerReveal><h2 data-reveal>Servicios</h2><p data-reveal>...</p></StaggerReveal>
