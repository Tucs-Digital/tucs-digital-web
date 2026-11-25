"use client";

import { EditorContent, useEditor, useEditorState, type JSONContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Bold, Italic, Link2, List, ListOrdered, Unlink } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { Input } from "@/components/ui/input";
import { editorialPlainText, editorialText, validEditorialLink, type EditorialDocument, type EditorialText } from "@/lib/content/service-rich-text";

const extensions = [StarterKit.configure({
  blockquote: false, code: false, codeBlock: false, heading: false, horizontalRule: false,
  strike: false, underline: false, trailingNode: false,
  link: { autolink: false, linkOnPaste: false, openOnClick: false, isAllowedUri: validEditorialLink },
})];

function initialDocument(value: EditorialText | undefined): JSONContent {
  if (value && typeof value !== "string") return value;
  return {
    type: "doc",
    content: (value ?? "").split(/\r?\n/).map(line => ({ type: "paragraph",
      ...(line ? { content: [{ type: "text", text: line }] } : {}),
    })),
  };
}

// Strip presentation-only attributes inserted by the editor. The API validates the document independently.
function withoutEditorAttributes(node: JSONContent): JSONContent {
  return {
    type: node.type,
    ...(node.text === undefined ? {} : { text: node.text }),
    ...(node.content ? { content: node.content.map(withoutEditorAttributes) } : {}),
    ...(node.type === "orderedList" && node.attrs?.start !== undefined ? { attrs: { start: node.attrs.start } } : {}),
    ...(node.type === "text" && node.marks?.length ? { marks: node.marks.map(mark =>
      mark.type === "link" && typeof mark.attrs?.href === "string" ? { type: mark.type, attrs: { href: mark.attrs.href } } : { type: mark.type },
    ) } : {}),
  };
}

export function RichTextField({ label, hint, value, max, onChange, disabled = false, required = false }: {
  label: string; hint?: string; value?: EditorialText; max: number; onChange: (value: EditorialText) => void;
  disabled?: boolean; required?: boolean;
}) {
  const id = useId();
  const [editingLink, setEditingLink] = useState(false);
  const [url, setUrl] = useState("");
  const [linkError, setLinkError] = useState("");
  const [formatError, setFormatError] = useState("");
  const count = value ? editorialPlainText(value).length : 0;
  const error = count > max ? `Máximo ${max} caracteres.` : formatError;
  const editor = useEditor({
    extensions, content: initialDocument(value), immediatelyRender: false, editable: !disabled,
    editorProps: { attributes: {
      class: "cms-rich-content", role: "textbox", "aria-multiline": "true",
      "aria-labelledby": `${id}-label`, "aria-describedby": `${id}-help`,
      "aria-required": String(required),
    } },
    onUpdate({ editor }) {
      const doc = withoutEditorAttributes(editor.getJSON());
      const hasText = !!editorialPlainText(doc).trim();
      const isValid = !hasText || editorialText(max).safeParse(doc).success;
      setFormatError(isValid ? "" : "Simplificá el formato: usá párrafos, listas sin anidar y enlaces HTTPS.");
      // Keep invalid documents in form state so validation blocks save instead of losing input.
      onChange(hasText ? doc as EditorialDocument : "");
    },
  });
  useEffect(() => { editor?.setEditable(!disabled, false); }, [editor, disabled]);
  useEffect(() => {
    editor?.view.dom.setAttribute("aria-invalid", String(!!error));
  }, [editor, error]);
  const active = useEditorState({
    editor,
    selector: ({ editor }) => ({
      bold: !!editor?.isActive("bold"), italic: !!editor?.isActive("italic"), link: !!editor?.isActive("link"),
      bullets: !!editor?.isActive("bulletList"), numbers: !!editor?.isActive("orderedList"),
    }),
  });
  function applyLink() {
    const href = url.trim();
    if (!validEditorialLink(href)) { setLinkError("Ingresá un enlace HTTPS válido."); return; }
    if (editor?.state.selection.empty && !editor.isActive("link")) {
      setLinkError("Seleccioná el texto que querés enlazar."); return;
    }
    if (!editor?.chain().focus().extendMarkRange("link").setLink({ href }).run()) {
      setLinkError("Seleccioná el texto que querés enlazar."); return;
    }
    setEditingLink(false);
  }
  return <div className="cms-field">
    <span className="cms-field-label" id={`${id}-label`}>{label}</span>
    <div className="cms-rich-field" data-invalid={error ? "true" : undefined} inert={disabled}>
      <div className="cms-rich-toolbar" role="group" aria-label={`Formato de ${label}`}>
        <button type="button" className="cms-icon-button" aria-label="Negrita" title="Negrita" aria-pressed={!!active?.bold}
          disabled={!editor} onClick={() => editor?.chain().focus().toggleBold().run()}><Bold size={17} aria-hidden="true" /></button>
        <button type="button" className="cms-icon-button" aria-label="Cursiva" title="Cursiva" aria-pressed={!!active?.italic}
          disabled={!editor} onClick={() => editor?.chain().focus().toggleItalic().run()}><Italic size={17} aria-hidden="true" /></button>
        <button type="button" className="cms-icon-button" aria-label="Lista con viñetas" title="Lista con viñetas" aria-pressed={!!active?.bullets}
          disabled={!editor} onClick={() => editor?.chain().focus().toggleBulletList().run()}><List size={17} aria-hidden="true" /></button>
        <button type="button" className="cms-icon-button" aria-label="Lista numerada" title="Lista numerada" aria-pressed={!!active?.numbers}
          disabled={!editor} onClick={() => editor?.chain().focus().toggleOrderedList().run()}><ListOrdered size={17} aria-hidden="true" /></button>
        <button type="button" className="cms-icon-button" aria-label="Editar enlace" title="Editar enlace" aria-expanded={editingLink}
          disabled={!editor} onClick={() => {
            setUrl(editor?.getAttributes("link").href ?? "");
            setLinkError("");
            setEditingLink(!editingLink);
          }}><Link2 size={17} aria-hidden="true" /></button>
      </div>
      {editingLink && <div className="cms-rich-link">
        <label>Destino del enlace<Input inputMode="url" value={url} maxLength={400} placeholder="https://"
          aria-invalid={!!linkError} onChange={event => { setUrl(event.target.value); setLinkError(""); }}
          onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); applyLink(); } }} /></label>
        <div className="cms-editor-buttons">
          <button type="button" className="cms-action-secondary" onClick={applyLink}>Aplicar enlace</button>
          <button type="button" className="cms-icon-button" aria-label="Quitar enlace" title="Quitar enlace" disabled={!active?.link}
            onClick={() => { editor?.chain().focus().extendMarkRange("link").unsetLink().run(); setEditingLink(false); }}><Unlink size={16} aria-hidden="true" /></button>
          <button type="button" className="cms-row-link" onClick={() => { setEditingLink(false); editor?.commands.focus(); }}>Cancelar enlace</button>
        </div>
        {linkError && <small className="cms-field-error" role="alert">{linkError}</small>}
      </div>}
      <EditorContent editor={editor} />
    </div>
    <small id={`${id}-help`} className={error ? "cms-field-error" : undefined}>{error || hint || "Podés usar formato y listas."} · {count}/{max}</small>
  </div>;
}
