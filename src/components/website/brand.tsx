import Image from "next/image";
import Link from "next/link";
import { site } from "@/config/site";

export function Brand() {
  return (
    <Link href="/" className="brand" aria-label={`${site.name} — Inicio`}>
      <Image src="/assets/logos/logo-horizontal-original.png" width={920} height={301}
        sizes="112px" alt={site.name} />
    </Link>
  );
}
