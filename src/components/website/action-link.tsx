import type { Route } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

type ActionLinkProps = {
  href: Route;
  children: React.ReactNode;
  appearance?: "solid" | "text";
};

export function ActionLink({ href, children, appearance = "solid" }: ActionLinkProps) {
  return (
    <Link className={`action action-${appearance}`} href={href}>
      {children}<ArrowUpRight size={16} aria-hidden="true" />
    </Link>
  );
}
