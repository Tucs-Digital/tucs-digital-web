import type { Route } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  appearance?: "solid" | "text";
  label?: string;
  motion?: "magnetic" | "soft";
  icon?: ReactNode;
};

export function ActionContent({ children, icon = <ArrowUpRight size={16} aria-hidden="true" /> }: {
  children: ReactNode; icon?: ReactNode;
}) {
  return <span data-cta-body="">{children}{icon}</span>;
}

export function ActionLink({ href, children, appearance = "solid", label, prefetch, motion = "soft", icon }:
  Props & { href: Route; prefetch?: false }) {
  return (
    <Link className={`action action-${appearance}`} href={href} aria-label={label} prefetch={prefetch} data-cta={motion}>
      <ActionContent icon={icon}>{children}</ActionContent>
    </Link>
  );
}

export function DirectAction({ href, children, appearance = "text", label, motion = "soft", icon }:
  Props & { href: `https://${string}` | `tel:${string}` }) {
  return <a className={`action action-${appearance}`} href={href} aria-label={label} rel="external" data-cta={motion}>
    <ActionContent icon={icon}>{children}</ActionContent>
  </a>;
}
