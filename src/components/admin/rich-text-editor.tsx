"use client";

import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import { useId, useState } from "react";
import { cn } from "@/lib/utils/cn";

/*
 * Uređivač teksta članka. Sprema JSON (ne HTML) u skriveno polje forme; javna
 * stranica ga prikazuje komponentom RichText, koja dopušta samo iste čvorove
 * kao ovaj uređivač (odlomci, naslovi h2/h3, popisi, citat, poveznice).
 */

function ToolButton({
  icon: Icon,
  label,
  active,
  disabled,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "grid size-9 place-items-center rounded-lg text-neutral-700 transition-colors hover:bg-neutral-100 disabled:opacity-40",
        active && "bg-green-100 text-green-900",
      )}
    >
      <Icon aria-hidden="true" className="size-4" />
    </button>
  );
}

function Toolbar({ editor }: { editor: Editor }) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      ul: e.isActive("bulletList"),
      ol: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      link: e.isActive("link"),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });

  const chain = () => editor.chain().focus();

  function editLink() {
    const previous = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt(
      "Adresa poveznice (https://…). Ostavite prazno za uklanjanje.",
      previous ?? "https://",
    );
    if (url === null) return;
    if (url.trim() === "") {
      chain().extendMarkRange("link").unsetLink().run();
      return;
    }
    if (!/^(https?:\/\/|mailto:|\/(?!\/))/i.test(url.trim())) {
      window.alert("Poveznica mora počinjati s https://, http://, mailto: ili / (stranica kluba).");
      return;
    }
    chain().extendMarkRange("link").setLink({ href: url.trim() }).run();
  }

  return (
    <div
      role="toolbar"
      aria-label="Oblikovanje teksta"
      className="flex flex-wrap gap-1 border-b border-neutral-200 p-1.5"
    >
      <ToolButton
        icon={Bold}
        label="Podebljano"
        active={s.bold}
        onClick={() => chain().toggleBold().run()}
      />
      <ToolButton
        icon={Italic}
        label="Kurziv"
        active={s.italic}
        onClick={() => chain().toggleItalic().run()}
      />
      <span aria-hidden="true" className="mx-1 w-px bg-neutral-200" />
      <ToolButton
        icon={Heading2}
        label="Podnaslov"
        active={s.h2}
        onClick={() => chain().toggleHeading({ level: 2 }).run()}
      />
      <ToolButton
        icon={Heading3}
        label="Manji podnaslov"
        active={s.h3}
        onClick={() => chain().toggleHeading({ level: 3 }).run()}
      />
      <ToolButton
        icon={List}
        label="Popis s točkama"
        active={s.ul}
        onClick={() => chain().toggleBulletList().run()}
      />
      <ToolButton
        icon={ListOrdered}
        label="Numerirani popis"
        active={s.ol}
        onClick={() => chain().toggleOrderedList().run()}
      />
      <ToolButton
        icon={Quote}
        label="Citat"
        active={s.quote}
        onClick={() => chain().toggleBlockquote().run()}
      />
      <ToolButton icon={Link2} label="Poveznica" active={s.link} onClick={editLink} />
      <span aria-hidden="true" className="mx-1 w-px bg-neutral-200" />
      <ToolButton
        icon={Undo2}
        label="Poništi"
        disabled={!s.canUndo}
        onClick={() => chain().undo().run()}
      />
      <ToolButton
        icon={Redo2}
        label="Ponovi"
        disabled={!s.canRedo}
        onClick={() => chain().redo().run()}
      />
    </div>
  );
}

export function RichTextEditor({
  name,
  label,
  initialContent,
}: {
  name: string;
  label: string;
  initialContent: unknown;
}) {
  const labelId = useId();
  const [json, setJson] = useState(() => (initialContent ? JSON.stringify(initialContent) : ""));

  const editor = useEditor({
    immediatelyRender: false, // bez razlike između servera i preglednika (SSR)
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        code: false,
        codeBlock: false,
        underline: false,
        strike: false,
        link: {
          openOnClick: false,
          autolink: true,
          protocols: ["http", "https", "mailto"],
          HTMLAttributes: { rel: "noopener noreferrer" },
        },
      }),
    ],
    content: (initialContent as object | null) ?? "",
    editorProps: {
      attributes: {
        "aria-labelledby": labelId,
        "aria-multiline": "true",
        role: "textbox",
        class: "rich-text min-h-72 px-4 py-3 focus:outline-none",
      },
    },
    onUpdate: ({ editor: e }) => setJson(e.isEmpty ? "" : JSON.stringify(e.getJSON())),
  });

  return (
    <div className="flex flex-col gap-1.5">
      <span id={labelId} className="text-sm font-semibold text-neutral-800">
        {label}
      </span>
      <div className="overflow-hidden rounded-xl border border-neutral-300 bg-white focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-orange-500">
        {editor ? (
          <Toolbar editor={editor} />
        ) : (
          <div className="h-12 border-b border-neutral-200" />
        )}
        <EditorContent editor={editor} />
      </div>
      <input type="hidden" name={name} value={json} />
      <p className="text-xs text-neutral-600">
        Prečaci: Ctrl+B podebljano, Ctrl+I kurziv, Ctrl+Z poništi.
      </p>
    </div>
  );
}
