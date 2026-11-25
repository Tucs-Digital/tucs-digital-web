import { Fragment } from "react";
import type { EditorialDocument, EditorialText } from "@/lib/content/service-rich-text";

type Block = EditorialDocument["content"][number];
type Paragraph = Extract<Block, { type: "paragraph" }>;
function CopyParagraph({ block }: { block: Paragraph }) {
  return <p>{block.content?.map((span, i) => {
    if (span.type === "hardBreak") return <br key={i} />;
    const content = (span.marks ?? []).reduce<React.ReactNode>((child, mark) => {
      if (mark.type === "bold") return <strong>{child}</strong>;
      if (mark.type === "italic") return <em>{child}</em>;
      return <a href={mark.attrs.href}>{child}</a>;
    }, span.text);
    return <Fragment key={i}>{content}</Fragment>;
  })}</p>;
}

export function EditorialCopy({ value, className }: { value: EditorialText; className?: string }) {
  if (typeof value === "string") return <p className={className}>{value}</p>;
  return <div className={`service-rich-copy ${className ?? ""}`}>{value.content.map((block, i) => {
    if (block.type === "paragraph") return <CopyParagraph key={i} block={block} />;
    const List = block.type === "orderedList" ? "ol" : "ul";
    return <List key={i} start={block.type === "orderedList" ? block.attrs?.start : undefined}>
      {block.content.map((item, j) => <li key={j}>{item.content.map((paragraph, k) => <CopyParagraph key={k} block={paragraph} />)}</li>)}
    </List>;
  })}</div>;
}
