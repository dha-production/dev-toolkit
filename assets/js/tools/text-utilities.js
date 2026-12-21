/**
 * text-utilities.js — case conversion, counters and line tools.
 */
import { h } from "../core/dom.js";
import { checkText, fail, ok } from "../core/validation.js";
import { actionButton, copyButton, panel, statusLine, textArea, toolbar } from "../components/tool-ui.js";

export const meta = {
  id: "text-utilities",
  title: "Text Utilities",
  description: "Change case, count words, clean spaces, remove duplicate lines and sort lines.",
  category: "text",
  icon: "type",
  keywords: ["text", "uppercase", "lowercase", "title case", "sentence case", "count", "words", "duplicate", "sort", "lines", "spaces"],
};

const LINE_BREAK = /\r\n|\r|\n/;
const collator = new Intl.Collator("en", { numeric: true, sensitivity: "variant" });

const guard = (text, fn) => checkText(text) ? fail(checkText(text)) : ok(fn(text));

export const toUpper = (text) => guard(text, (t) => t.toUpperCase());
export const toLower = (text) => guard(text, (t) => t.toLowerCase());

/** "hello wORLD, it's me" -> "Hello World, It's Me" */
export const toTitleCase = (text) => guard(text, (t) => t.toLowerCase().replace(/(^|[\s"(\[{\-–—/])(\p{L})/gu, (_, before, letter) => before + letter.toUpperCase()));

/** Capitalizes the first letter of every sentence. */
export const toSentenceCase = (text) =>
  guard(text, (t) => t.toLowerCase().replace(/(^\s*|[.!?]\s+|\n\s*)(\p{L})/gu, (_, before, letter) => before + letter.toUpperCase()));

export function countStats(text) {
  const error = checkText(text);
  if (error) return fail(error);
  const trimmed = text.trim();
  return ok({
    characters: Array.from(text).length,
    charactersNoSpaces: Array.from(text.replace(/\s/g, "")).length,
    words: trimmed === "" ? 0 : trimmed.split(/\s+/).length,
    lines: text === "" ? 0 : text.split(LINE_BREAK).length,
  });
}

/** Collapses runs of spaces/tabs to one space and trims every line. Keeps line breaks. */
export const removeExtraSpaces = (text) =>
  guard(text, (t) => t.split(LINE_BREAK).map((line) => line.replace(/[ \t\u00A0]+/g, " ").trim()).join("\n"));

/** Keeps the first occurrence of every line, preserving order. */
export function removeDuplicateLines(text, { ignoreCase = false } = {}) {
  return guard(text, (t) => {
    const seen = new Set();
    return t.split(LINE_BREAK).filter((line) => {
      const key = ignoreCase ? line.toLowerCase() : line;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).join("\n");
  });
}

/** @param {"asc"|"desc"} direction */
export function sortLines(text, direction = "asc") {
  if (direction !== "asc" && direction !== "desc") return fail("Sort direction must be asc or desc.");
  return guard(text, (t) => {
    const lines = t.split(LINE_BREAK).sort(collator.compare);
    return (direction === "desc" ? lines.reverse() : lines).join("\n");
  });
}

export function mount(container, ctx) {
  const status = statusLine();
  const input = textArea({ label: "Input", placeholder: "Type or paste text…", rows: 14 });
  const output = textArea({ label: "Result", readOnly: true, rows: 14 });
  const stats = h("dl", { class: "stats" });

  const renderStats = () => {
    const result = countStats(input.input.value);
    stats.replaceChildren();
    if (!result.ok) return status.error(result.error);
    const labels = [["words", "Words"], ["characters", "Characters"], ["charactersNoSpaces", "No spaces"], ["lines", "Lines"]];
    for (const [key, label] of labels) {
      stats.append(h("div", { class: "stat" }, h("dt", {}, label), h("dd", {}, result.value[key].toLocaleString("en-US"))));
    }
  };
  input.input.addEventListener("input", renderStats);

  const apply = (fn, message) => {
    const result = fn(input.input.value);
    if (!result.ok) return status.error(result.error);
    output.input.value = result.value;
    status.ok(message);
  };

  const op = (label, fn, message) => actionButton({ label, onClick: () => apply(fn, message) });

  container.append(
    toolbar(
      op("UPPERCASE", toUpper, "Converted to uppercase."),
      op("lowercase", toLower, "Converted to lowercase."),
      op("Title Case", toTitleCase, "Converted to Title Case."),
      op("Sentence case", toSentenceCase, "Converted to sentence case."),
    ),
    toolbar(
      op("Remove extra spaces", removeExtraSpaces, "Extra spaces removed."),
      op("Remove duplicate lines", (t) => removeDuplicateLines(t), "Duplicate lines removed."),
      op("Sort A → Z", (t) => sortLines(t, "asc"), "Lines sorted ascending."),
      op("Sort Z → A", (t) => sortLines(t, "desc"), "Lines sorted descending."),
      actionButton({ label: "Use result as input", variant: "ghost", onClick: () => { input.input.value = output.input.value; renderStats(); } }),
      actionButton({ label: "Clear", iconName: "trash", variant: "ghost", onClick: () => { input.input.value = ""; output.input.value = ""; status.clear(); renderStats(); } }),
    ),
    status.el,
    stats,
    h("div", { class: "tool-grid" }, panel({ title: "Input", children: [input.root] }), panel({ title: "Output", actions: [copyButton(() => output.input.value, ctx)], children: [output.root] })),
  );
  renderStats();
}
