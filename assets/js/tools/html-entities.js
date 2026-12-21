/**
 * html-entities.js — pure-string HTML entity encoder and decoder (Unicode safe).
 * Never assigns user input to innerHTML or executes HTML/JS.
 */
import { h } from "../core/dom.js";
import { checkText, fail, ok } from "../core/validation.js";
import { actionButton, copyButton, noteBox, panel, selectField, statusLine, textArea, toolbar } from "../components/tool-ui.js";

export const meta = {
  id: "html-entities",
  title: "HTML Entity Encoder & Decoder",
  description: "Safely encode and decode HTML entities, including Unicode characters and emoji.",
  category: "encoding",
  icon: "code",
  keywords: ["html", "entity", "entities", "escape", "unescape", "encode", "decode", "xss", "unicode"],
};

const BASIC_ESCAPE = Object.freeze({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
});

const NAMED_ENTITIES = Object.freeze({
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: "\u00A0",
  iexcl: "¡",
  cent: "¢",
  pound: "£",
  curren: "¤",
  yen: "¥",
  brvbar: "¦",
  sect: "§",
  copy: "©",
  ordf: "ª",
  laquo: "«",
  not: "¬",
  reg: "®",
  deg: "°",
  plusmn: "±",
  sup2: "²",
  sup3: "³",
  acute: "´",
  micro: "µ",
  para: "¶",
  middot: "·",
  ordm: "º",
  raquo: "»",
  frac14: "¼",
  frac12: "½",
  frac34: "¾",
  iquest: "¿",
  times: "×",
  divide: "÷",
  ndash: "–",
  mdash: "—",
  lsquo: "‘",
  rsquo: "’",
  sbquo: "‚",
  ldquo: "“",
  rdquo: "”",
  bdquo: "„",
  dagger: "†",
  Dagger: "‡",
  bull: "•",
  hellip: "…",
  permil: "‰",
  prime: "′",
  Prime: "″",
  lsaquo: "‹",
  rsaquo: "›",
  euro: "€",
  trade: "™",
  larr: "←",
  uarr: "↑",
  rarr: "→",
  darr: "↓",
  harr: "↔",
  minus: "−",
  infin: "∞",
  ne: "≠",
  le: "≤",
  ge: "≥",
  approx: "≈",
  check: "✓",
  cross: "✗",
  hearts: "♥",
});

/**
 * Encodes HTML entities.
 * Modes:
 *  - "nonAscii": encodes & < > " ' plus characters above U+007E (default)
 *  - "minimal":  encodes only & < > " '
 *  - "all":      encodes every non-alphanumeric character
 */
export function encodeHtmlEntities(text, { mode = "nonAscii" } = {}) {
  const sizeError = checkText(text);
  if (sizeError) return fail(sizeError);
  if (!["nonAscii", "minimal", "all"].includes(mode)) {
    return fail("Mode must be nonAscii, minimal, or all.");
  }

  let out = "";
  for (const ch of text) {
    if (BASIC_ESCAPE[ch]) {
      out += BASIC_ESCAPE[ch];
      continue;
    }
    const cp = ch.codePointAt(0);
    if (mode === "nonAscii" && cp > 0x7e) {
      out += `&#x${cp.toString(16).toUpperCase()};`;
    } else if (mode === "all" && !/^[A-Za-z0-9]$/.test(ch)) {
      out += `&#x${cp.toString(16).toUpperCase()};`;
    } else {
      out += ch;
    }
  }
  return ok(out);
}

/**
 * Decodes named, decimal, and hexadecimal HTML entities safely as plain text.
 * Rejects lone surrogates and out-of-range code points.
 */
export function decodeHtmlEntities(text) {
  const sizeError = checkText(text);
  if (sizeError) return fail(sizeError);

  const decoded = text.replace(/&(?:#(\d{1,7})|#x([0-9a-fA-F]{1,6})|([a-zA-Z][a-zA-Z0-9]{1,31}));/g, (full, dec, hex, name) => {
    if (dec !== undefined || hex !== undefined) {
      const cp = dec !== undefined ? parseInt(dec, 10) : parseInt(hex, 16);
      if (cp < 1 || cp > 0x10ffff || (cp >= 0xd800 && cp <= 0xdfff)) {
        return full;
      }
      return String.fromCodePoint(cp);
    }
    return Object.hasOwn(NAMED_ENTITIES, name) ? NAMED_ENTITIES[name] : full;
  });

  return ok(decoded);
}

export function mount(container, ctx) {
  const status = statusLine();
  const modeSelect = selectField({
    label: "Encoding mode",
    options: [
      ["nonAscii", "HTML specials + non-ASCII (Unicode)"],
      ["minimal", "HTML specials only (& < > \" ')"],
      ["all", "All non-alphanumeric characters"],
    ],
    value: "nonAscii",
  });
  const input = textArea({ label: "Input", placeholder: '<script>alert("Hello — 🚀")</script>', rows: 14 });
  const output = textArea({ label: "Result", readOnly: true, rows: 14 });

  const run = (fn, message) => {
    const res = fn(input.input.value);
    if (!res.ok) {
      output.input.value = "";
      return status.error(res.error);
    }
    output.input.value = res.value;
    status.ok(message);
  };

  container.append(
    toolbar(
      modeSelect.root,
      actionButton({ label: "Encode", variant: "primary", primary: true, iconName: "arrow", onClick: () => run((t) => encodeHtmlEntities(t, { mode: modeSelect.select.value }), "HTML entities encoded.") }),
      actionButton({ label: "Decode", iconName: "swap", onClick: () => run(decodeHtmlEntities, "HTML entities decoded.") }),
      actionButton({ label: "Sample", onClick: () => { input.input.value = '<div class="greeting">Hello & welcome — © 2026 🚀</div>'; status.info("Sample loaded."); } }),
      actionButton({ label: "Clear", iconName: "trash", variant: "ghost", onClick: () => { input.input.value = ""; output.input.value = ""; status.clear(); input.input.focus(); } }),
    ),
    status.el,
    h("div", { class: "tool-grid" }, panel({ title: "Input", children: [input.root] }), panel({ title: "Output", actions: [copyButton(() => output.input.value, ctx)], children: [output.root] })),
    noteBox("Input is processed strictly as plain text. HTML and JavaScript from your input are never parsed or executed."),
  );
}
