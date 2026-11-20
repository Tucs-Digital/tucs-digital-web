import type { ComponentProps } from "react";

// shadcn/ui Card, adaptada a los tokens del panel.
export function Card({ className = "", ...props }: ComponentProps<"div">) {
  return <div data-slot="card" className={`cms-card ${className}`} {...props} />;
}
