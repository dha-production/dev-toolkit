/**
 * tools/index.js
 * Central registry of categories and all 12 developer tools.
 */
import * as jsonFormatter from "./json-formatter.js";
import * as base64Converter from "./base64-converter.js";
import * as urlConverter from "./url-converter.js";
import * as hashGenerator from "./hash-generator.js";
import * as colorConverter from "./color-converter.js";
import * as textUtilities from "./text-utilities.js";
import * as uuidGenerator from "./uuid-generator.js";
import * as timestampConverter from "./timestamp-converter.js";
import * as regexTester from "./regex-tester.js";
import * as htmlEntities from "./html-entities.js";
import * as markdownPreview from "./markdown-preview.js";
import * as numberConverter from "./number-converter.js";

export const CATEGORIES = Object.freeze([
  { id: "data", title: "Data and Formatting", shortTitle: "Data & Format", icon: "database", description: "Format, validate and preview structured data and Markdown." },
  { id: "encoding", title: "Encoding and Decoding", shortTitle: "Encoding", icon: "binary", description: "Convert safely between text, Base64, URLs and HTML entities." },
  { id: "security", title: "Security and Hashing", shortTitle: "Security", icon: "shield", description: "Generate cryptographic digests and RFC 4122 UUIDs locally." },
  { id: "text", title: "Text Utilities", shortTitle: "Text", icon: "type", description: "Transform, count, sort and match text patterns." },
  { id: "conversion", title: "Conversion Tools", shortTitle: "Conversion", icon: "swap", description: "Convert colors, Unix timestamps and arbitrary-precision numbers." },
]);

export const CATEGORY_BY_ID = Object.freeze(
  Object.fromEntries(CATEGORIES.map((category) => [category.id, category])),
);

const MODULES = [
  jsonFormatter,
  markdownPreview,
  base64Converter,
  urlConverter,
  htmlEntities,
  hashGenerator,
  uuidGenerator,
  textUtilities,
  regexTester,
  colorConverter,
  timestampConverter,
  numberConverter,
];

export const TOOLS = Object.freeze(
  MODULES.map((mod) => ({ ...mod.meta, mount: mod.mount })),
);

export const TOOL_BY_ID = Object.freeze(
  Object.fromEntries(TOOLS.map((tool) => [tool.id, tool])),
);

export function toolsInCategory(categoryId) {
  return TOOLS.filter((tool) => tool.category === categoryId);
}

/** Case-insensitive search across tool title, description, category title and keywords. */
export function searchTools(query) {
  const q = String(query ?? "").trim().toLowerCase();
  if (!q) return [...TOOLS];
  return TOOLS.filter((tool) => {
    const category = CATEGORY_BY_ID[tool.category]?.title ?? "";
    const haystack = [tool.title, tool.description, category, ...(tool.keywords ?? [])].join(" ").toLowerCase();
    return q.split(/\s+/).every((term) => haystack.includes(term));
  });
}
