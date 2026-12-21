/**
 * markdown-preview.js — live Markdown editor and sanitized preview.
 * Uses locally vendored Marked v18.4.2 and DOMPurify v3.5.2.
 * Raw HTML is disabled by default and external images are blocked automatically.
 */
import { Marked } from "../../vendor/marked.esm.js";
import DOMPurify from "../../vendor/purify.es.mjs";
import { h, debounce } from "../core/dom.js";
import { LIMITS, checkText, fail, ok } from "../core/validation.js";
import { actionButton, copyButton, downloadButton, noteBox, panel, statusLine, textArea, toolbar } from "../components/tool-ui.js";

export const meta = {
  id: "markdown-preview",
  title: "Markdown Live Preview",
  description: "Write Markdown and preview safely rendered HTML with raw HTML disabled and external images blocked.",
  category: "data",
  icon: "markdown",
  keywords: ["markdown", "md", "preview", "editor", "gfm", "table", "sanitize", "export"],
};

export const SAMPLE_MARKDOWN = `# DevToolkit Markdown Preview

Write **bold**, *italic*, ~~strikethrough~~, or inline \`code\` with live, sanitized rendering.

> All processing happens locally in your browser. Raw HTML is disabled by default and external images are blocked for privacy.

## Features

- Headings, paragraphs, and blockquotes
- Ordered and unordered lists
- Tables and fenced code blocks

### Quick Checklist

1. Edit Markdown on the left
2. Inspect the live preview on the right
3. Export your document as a \`.md\` file

## Example Table

| Tool | Category | Engine |
| --- | --- | --- |
| JSON Formatter | Data | Native JSON |
| Hash Generator | Security | Web Crypto API |
| Markdown Preview | Data | Marked + DOMPurify |

## Code Block

\`\`\`javascript
const greeting = "Hello from DevToolkit!";
console.log(greeting);
\`\`\`

## External Image Protection

![Remote tracking pixel](https://example.com/pixel.png)
`;

function escapeHtml(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isSafeLinkHref(href) {
  const value = String(href ?? "").trim();
  if (!value) return false;
  if (value.startsWith("#")) return true;
  if (/^https?:\/\//i.test(value) || /^mailto:/i.test(value)) return true;
  // Relative paths without a URL scheme or protocol-relative prefix
  if (!value.startsWith("//") && !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(value)) return true;
  return false;
}

function isLocalRelativeImage(href) {
  const value = String(href ?? "").trim();
  if (!value) return false;
  if (value.startsWith("//")) return false;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(value)) return false;
  return true;
}

function createMarkdownParser() {
  return new Marked({
    gfm: true,
    breaks: false,
    renderer: {
      // Raw HTML is disabled by default: display as harmless escaped text.
      html({ text }) {
        return escapeHtml(text);
      },
      // Block external images (http, https, protocol-relative, data, javascript, etc.).
      image({ href, title, text }) {
        const alt = text || "image";
        if (!isLocalRelativeImage(href)) {
          return `<span class="md-image-blocked" role="note">[External image blocked: ${escapeHtml(alt)}]</span>`;
        }
        const titleAttr = title ? ` title="${escapeHtml(title)}"` : "";
        return `<img src="${escapeHtml(href)}" alt="${escapeHtml(alt)}" loading="lazy"${titleAttr}>`;
      },
      // Allow only safe link protocols; neutralize javascript:, data:, vbscript:.
      link({ href, title, text, tokens, autolink }) {
        const inner = autolink ? escapeHtml(text) : this.parser.parseInline(tokens);
        if (!isSafeLinkHref(href)) return inner;
        const safeHref = escapeHtml(href.trim());
        const isExternal = /^https?:\/\//i.test(href.trim());
        const titleAttr = title ? ` title="${escapeHtml(title)}"` : "";
        const extAttr = isExternal ? ' target="_blank" rel="noopener noreferrer"' : "";
        return `<a href="${safeHref}"${titleAttr}${extAttr}>${inner}</a>`;
      },
    },
  });
}

const parser = createMarkdownParser();

/**
 * Converts Markdown into sanitized HTML.
 * Raw HTML is escaped in the Marked renderer (protecting both Node.js and browser
 * callers), and DOMPurify performs a second sanitization pass in the browser.
 */
export function renderMarkdown(markdown) {
  const sizeError = checkText(markdown, LIMITS.maxMarkdownChars);
  if (sizeError) return fail(sizeError);

  const rawHtml = parser.parse(markdown);
  const html = typeof rawHtml === "string" ? rawHtml : "";

  if (DOMPurify && DOMPurify.isSupported && typeof DOMPurify.sanitize === "function") {
    const clean = DOMPurify.sanitize(html, {
      USE_PROFILES: { html: true },
      FORBID_TAGS: ["script", "style", "iframe", "object", "embed", "form", "input", "button", "textarea", "select", "meta", "link", "base"],
      FORBID_ATTR: ["style", "onerror", "onload", "onclick", "onmouseover", "onfocus", "onblur"],
    });
    return ok(clean);
  }

  return ok(html);
}

/** Inserts sanitized HTML via DOMParser so live document innerHTML is never assigned. */
function setPreviewContent(previewEl, sanitizedHtml) {
  const doc = new DOMParser().parseFromString(sanitizedHtml, "text/html");
  // Defense-in-depth: strip any non-local image src that could slip through.
  doc.querySelectorAll("img").forEach((img) => {
    const src = img.getAttribute("src") ?? "";
    if (!isLocalRelativeImage(src)) {
      const alt = img.getAttribute("alt") || "image";
      const placeholder = doc.createElement("span");
      placeholder.className = "md-image-blocked";
      placeholder.setAttribute("role", "note");
      placeholder.textContent = `[External image blocked: ${alt}]`;
      img.replaceWith(placeholder);
    }
  });
  previewEl.replaceChildren(...Array.from(doc.body.childNodes));
}

export function mount(container, ctx) {
  const status = statusLine();
  const input = textArea({ label: "Markdown editor", rows: 20, placeholder: "# Start writing Markdown…", spellcheck: true });
  input.input.value = SAMPLE_MARKDOWN;

  const preview = h("article", { class: "md-preview", "aria-label": "Rendered Markdown preview" });

  const update = () => {
    const res = renderMarkdown(input.input.value);
    if (!res.ok) {
      preview.replaceChildren();
      return status.error(res.error);
    }
    setPreviewContent(preview, res.value);
    status.clear();
  };

  const debouncedUpdate = debounce(update, 120);
  input.input.addEventListener("input", debouncedUpdate);

  container.append(
    toolbar(
      actionButton({ label: "Sample", onClick: () => { input.input.value = SAMPLE_MARKDOWN; update(); status.info("Sample Markdown loaded."); } }),
      copyButton(() => input.input.value, ctx, "Copy Markdown"),
      downloadButton(() => input.input.value, "document.md", ctx, { mime: "text/markdown", label: "Export .md" }),
      actionButton({ label: "Clear", iconName: "trash", variant: "ghost", onClick: () => { input.input.value = ""; update(); input.input.focus(); } }),
    ),
    status.el,
    h(
      "div",
      { class: "tool-grid tool-grid--markdown" },
      panel({ title: "Editor", children: [input.root] }),
      panel({ title: "Live Preview", children: [preview] }),
    ),
    noteBox("Raw HTML is disabled and output is sanitized with DOMPurify. External images are blocked automatically to prevent unintended network requests."),
  );

  update();

  return () => debouncedUpdate.cancel();
}
