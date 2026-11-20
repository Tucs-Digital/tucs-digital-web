import type { ComponentProps } from "react";

// shadcn/ui Input con foco y contraste definidos en admin.css.
export function Input({ type, className = "", ...props }: ComponentProps<"input">) {
  return <input type={type} data-slot="input" className={`cms-input ${className}`} {...props} />;
}
