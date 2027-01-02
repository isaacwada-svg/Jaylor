import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { parseMarkdownBlocks, renderMarkdown, markdownToPlainText } from "./blog-markdown";

describe("parseMarkdownBlocks", () => {
  it("parses headings", () => {
    expect(parseMarkdownBlocks("## A heading\n\n### A subheading")).toEqual([
      { type: "heading", level: 2, text: "A heading" },
      { type: "heading", level: 3, text: "A subheading" },
    ]);
  });

  it("joins wrapped paragraph lines into one paragraph", () => {
    const blocks = parseMarkdownBlocks("This is one\nparagraph split\nacross lines.");
    expect(blocks).toEqual([
      { type: "paragraph", text: "This is one paragraph split across lines." },
    ]);
  });

  it("separates paragraphs on a blank line", () => {
    const blocks = parseMarkdownBlocks("First paragraph.\n\nSecond paragraph.");
    expect(blocks).toEqual([
      { type: "paragraph", text: "First paragraph." },
      { type: "paragraph", text: "Second paragraph." },
    ]);
  });

  it("parses an unordered list", () => {
    const blocks = parseMarkdownBlocks("- one\n- two\n- three");
    expect(blocks).toEqual([{ type: "list", ordered: false, items: ["one", "two", "three"] }]);
  });

  it("parses an ordered list", () => {
    const blocks = parseMarkdownBlocks("1. first\n2. second");
    expect(blocks).toEqual([{ type: "list", ordered: true, items: ["first", "second"] }]);
  });

  it("parses a fenced code block verbatim, without inline parsing", () => {
    const blocks = parseMarkdownBlocks("```\nconst x = 1;\n**not bold**\n```");
    expect(blocks).toEqual([{ type: "code", text: "const x = 1;\n**not bold**" }]);
  });

  it("stops a paragraph when a heading follows with no blank line", () => {
    const blocks = parseMarkdownBlocks("Some text\n## Heading");
    expect(blocks).toEqual([
      { type: "paragraph", text: "Some text" },
      { type: "heading", level: 2, text: "Heading" },
    ]);
  });
});

describe("renderMarkdown", () => {
  it("renders headings, paragraphs, bold, italic, code, and links to real HTML", () => {
    const html = renderToStaticMarkup(
      renderMarkdown(
        "## Title\n\nThis is **bold**, this is *italic*, this is `code`, and a [link](https://example.com).",
      ),
    );
    expect(html).toContain("<h2>Title</h2>");
    expect(html).toContain("<strong>bold</strong>");
    expect(html).toContain("<em>italic</em>");
    expect(html).toContain("<code>code</code>");
    expect(html).toContain('href="https://example.com"');
    expect(html).toContain('target="_blank"');
  });

  it("renders lists as real ul/li elements", () => {
    const html = renderToStaticMarkup(renderMarkdown("- alpha\n- beta"));
    expect(html).toContain("<ul>");
    expect(html).toContain("<li>alpha</li>");
    expect(html).toContain("<li>beta</li>");
  });

  it("never interprets markdown-looking text as raw HTML (React escapes it)", () => {
    const html = renderToStaticMarkup(renderMarkdown("<script>alert(1)</script>"));
    expect(html).not.toContain("<script>alert(1)</script>");
    expect(html).toContain("&lt;script&gt;");
  });

  it("does not add target=_blank to internal links", () => {
    const html = renderToStaticMarkup(renderMarkdown("[home](/)"));
    expect(html).toContain('href="/"');
    expect(html).not.toContain("target=");
  });
});

describe("markdownToPlainText", () => {
  it("strips formatting and collapses whitespace", () => {
    expect(markdownToPlainText("## Title\n\nThis is **bold** and *italic* and `code`.")).toBe(
      "Title This is bold and italic and code.",
    );
  });

  it("strips links down to their label", () => {
    expect(markdownToPlainText("See [our site](https://example.com) for more.")).toBe(
      "See our site for more.",
    );
  });

  it("strips list markers", () => {
    expect(markdownToPlainText("- one\n- two")).toBe("one two");
  });

  it("strips fenced code blocks entirely", () => {
    expect(markdownToPlainText("Before\n```\ncode here\n```\nAfter")).toBe("Before After");
  });
});
