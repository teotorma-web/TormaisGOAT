import type { ReactNode } from "react";
import type { Json } from "@/types/database";

/*
 * Siguran prikaz sadržaja članka (JSON iz Tiptap uređivača u adminu, faza 4).
 * Ne koristi dangerouslySetInnerHTML: prikazuju se samo poznati čvorovi,
 * a poveznice samo s http(s)/mailto adresama. Nepoznati čvorovi se preskaču.
 */

type Mark = { type: string; attrs?: Record<string, unknown> };
type Node = {
  type?: string;
  text?: string;
  attrs?: Record<string, unknown>;
  marks?: Mark[];
  content?: Node[];
};

function safeHref(href: unknown) {
  if (typeof href !== "string") return null;
  return /^(https?:\/\/|mailto:|\/(?!\/))/i.test(href) ? href : null;
}

function applyMarks(text: ReactNode, marks: Mark[] = [], key: string): ReactNode {
  return marks.reduce<ReactNode>((acc, mark, i) => {
    const k = `${key}-${i}`;
    switch (mark.type) {
      case "bold":
        return <strong key={k}>{acc}</strong>;
      case "italic":
        return <em key={k}>{acc}</em>;
      case "underline":
        return <u key={k}>{acc}</u>;
      case "strike":
        return <s key={k}>{acc}</s>;
      case "link": {
        const href = safeHref(mark.attrs?.href);
        if (!href) return acc;
        const external = /^https?:\/\//i.test(href);
        return (
          <a
            key={k}
            href={href}
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="font-semibold text-green-700 underline decoration-orange-500 decoration-2 underline-offset-4"
          >
            {acc}
          </a>
        );
      }
      default:
        return acc;
    }
  }, text);
}

function renderNodes(nodes: Node[] | undefined, key: string): ReactNode[] {
  return (nodes ?? []).map((n, i) => renderNode(n, `${key}-${i}`));
}

function renderNode(node: Node, key: string): ReactNode {
  const children = renderNodes(node.content, key);
  switch (node.type) {
    case "text":
      return applyMarks(node.text ?? "", node.marks, key);
    case "paragraph":
      return <p key={key}>{children}</p>;
    case "heading": {
      // h1 je naslov stranice, pa sadržaj počinje od h2.
      const level = Math.min(Math.max(Number(node.attrs?.level) || 2, 2), 4);
      const Tag = `h${level}` as "h2" | "h3" | "h4";
      return <Tag key={key}>{children}</Tag>;
    }
    case "bulletList":
      return <ul key={key}>{children}</ul>;
    case "orderedList":
      return <ol key={key}>{children}</ol>;
    case "listItem":
      return <li key={key}>{children}</li>;
    case "blockquote":
      return <blockquote key={key}>{children}</blockquote>;
    case "hardBreak":
      return <br key={key} />;
    case "horizontalRule":
      return <hr key={key} />;
    default:
      return children.length ? <div key={key}>{children}</div> : null;
  }
}

export function RichText({ content }: { content: Json | null }) {
  if (!content || typeof content !== "object" || Array.isArray(content)) return null;
  const doc = content as Node;
  return <div className="rich-text">{renderNodes(doc.content, "n")}</div>;
}
