/**
 * A small, dependency-free markdown-to-React-elements renderer for the
 * blog's body_markdown field. Supports only what a single trusted author
 * actually needs (headings, paragraphs, bold/italic, links, lists, code) --
 * not a general-purpose markdown engine. Renders to React elements rather
 * than an HTML string, so there's no dangerouslySetInnerHTML and no need
 * for a sanitizer: React already escapes every text node.
 */
import { createElement, Fragment, type ReactNode } from "react";

type InlineToken =
  | { type: "text"; value: string }
  | { type: "bold"; children: InlineToken[] }
  | { type: "italic"; children: InlineToken[] }
  | { type: "code"; value: string }
  | { type: "link"; href: string; children: InlineToken[] };

function parseInline(text: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  let i = 0;
  let buf = "";

  function flush() {
    if (buf) {
      tokens.push({ type: "text", value: buf });
      buf = "";
    }
  }

  while (i < text.length) {
    if (text.startsWith("**", i)) {
      const end = text.indexOf("**", i + 2);
      if (end !== -1) {
        flush();
        tokens.push({ type: "bold", children: parseInline(text.slice(i + 2, end)) });
        i = end + 2;
        continue;
      }
    }
    if (text[i] === "*" && text[i + 1] !== "*") {
      const end = text.indexOf("*", i + 1);
      if (end !== -1) {
        flush();
        tokens.push({ type: "italic", children: parseInline(text.slice(i + 1, end)) });
        i = end + 1;
        continue;
      }
    }
    if (text[i] === "`") {
      const end = text.indexOf("`", i + 1);
      if (end !== -1) {
        flush();
        tokens.push({ type: "code", value: text.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }
    if (text[i] === "[") {
      const closeBracket = text.indexOf("]", i + 1);
      if (closeBracket !== -1 && text[closeBracket + 1] === "(") {
        const closeParen = text.indexOf(")", closeBracket + 2);
        if (closeParen !== -1) {
          flush();
          const label = text.slice(i + 1, closeBracket);
          const href = text.slice(closeBracket + 2, closeParen);
          tokens.push({ type: "link", href, children: parseInline(label) });
          i = closeParen + 1;
          continue;
        }
      }
    }
    buf += text[i];
    i += 1;
  }
  flush();
  return tokens;
}

function renderInline(tokens: InlineToken[], keyPrefix: string): ReactNode[] {
  return tokens.map((token, idx) => {
    const key = `${keyPrefix}-${idx}`;
    switch (token.type) {
      case "text":
        return token.value;
      case "bold":
        return createElement("strong", { key }, renderInline(token.children, key));
      case "italic":
        return createElement("em", { key }, renderInline(token.children, key));
      case "code":
        return createElement("code", { key }, token.value);
      case "link": {
        const isExternal = /^https?:\/\//.test(token.href);
        return createElement(
          "a",
          {
            key,
            href: token.href,
            ...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {}),
          },
          renderInline(token.children, key),
        );
      }
    }
  });
}

type Block =
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "code"; text: string };

export function parseMarkdownBlocks(markdown: string): Block[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i] ?? "";

    if (line.trim() === "") {
      i += 1;
      continue;
    }

    if (line.startsWith("### ")) {
      blocks.push({ type: "heading", level: 3, text: line.slice(4).trim() });
      i += 1;
      continue;
    }
    if (line.startsWith("## ")) {
      blocks.push({ type: "heading", level: 2, text: line.slice(3).trim() });
      i += 1;
      continue;
    }

    if (line.startsWith("```")) {
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !(lines[i] ?? "").startsWith("```")) {
        codeLines.push(lines[i] ?? "");
        i += 1;
      }
      i += 1; // skip closing fence
      blocks.push({ type: "code", text: codeLines.join("\n") });
      continue;
    }

    const listMatch = /^(\s*)([-*]|\d+\.)\s+(.*)$/.exec(line);
    if (listMatch) {
      const ordered = /^\d+\.$/.test(listMatch[2] ?? "");
      const items: string[] = [];
      while (i < lines.length) {
        const m = /^(\s*)([-*]|\d+\.)\s+(.*)$/.exec(lines[i] ?? "");
        if (!m) break;
        items.push(m[3] ?? "");
        i += 1;
      }
      blocks.push({ type: "list", ordered, items });
      continue;
    }

    const paraLines: string[] = [];
    while (
      i < lines.length &&
      (lines[i] ?? "").trim() !== "" &&
      !/^(#{2,3})\s/.test(lines[i] ?? "")
    ) {
      const m = /^(\s*)([-*]|\d+\.)\s+(.*)$/.exec(lines[i] ?? "");
      if (m || (lines[i] ?? "").startsWith("```")) break;
      paraLines.push(lines[i] ?? "");
      i += 1;
    }
    blocks.push({ type: "paragraph", text: paraLines.join(" ") });
  }

  return blocks;
}

export function renderMarkdown(markdown: string): ReactNode {
  const blocks = parseMarkdownBlocks(markdown);
  return createElement(
    Fragment,
    null,
    blocks.map((block, idx) => {
      const key = `block-${idx}`;
      switch (block.type) {
        case "heading":
          return createElement(
            block.level === 2 ? "h2" : "h3",
            { key },
            renderInline(parseInline(block.text), key),
          );
        case "paragraph":
          return createElement("p", { key }, renderInline(parseInline(block.text), key));
        case "code":
          return createElement("pre", { key }, createElement("code", null, block.text));
        case "list":
          return createElement(
            block.ordered ? "ol" : "ul",
            { key },
            block.items.map((item, itemIdx) =>
              createElement(
                "li",
                { key: `${key}-${itemIdx}` },
                renderInline(parseInline(item), `${key}-${itemIdx}`),
              ),
            ),
          );
      }
    }),
  );
}

/** Plain-text excerpt (strips markdown syntax) -- used for meta descriptions when no excerpt is set. */
export function markdownToPlainText(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\*(.+?)\*/g, "$1")
    .replace(/`(.+?)`/g, "$1")
    .replace(/\[(.+?)\]\(.+?\)/g, "$1")
    .replace(/^\s*([-*]|\d+\.)\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}
