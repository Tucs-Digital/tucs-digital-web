import { Archive, Check, CircleDashed, PencilLine } from "lucide-react";
import { statusLabels, type CatalogStatus } from "@/lib/cms/catalogs";

const icons = { published: Check, draft: PencilLine, archived: Archive };

export function EditorialStatus({ status, isNew }: { status: CatalogStatus | null; isNew?: boolean }) {
  const Icon = status ? icons[status] : CircleDashed;
  return <span className="cms-editorial-status" data-status={status ?? (isNew ? "draft" : "unknown")}>
    <Icon size={14} aria-hidden="true" />{status ? statusLabels[status] : isNew ? "Nuevo borrador" : "Sin clasificar"}
  </span>;
}
