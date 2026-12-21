/**
 * json-formatter.js — format, minify and validate JSON.
 */
import { h } from "../core/dom.js";
import { checkText, fail, isBlank, ok } from "../core/validation.js";
import { actionButton, copyButton, downloadButton, panel, selectField, statusLine, textArea, toolbar } from "../components/tool-ui.js";

export const meta = {
  id: "json-formatter",
  title: "JSON Formatter & Validator",
  description: "Format, minify and validate JSON with clear error messages.",
  category: "data",
  icon: "braces",
  keywords: ["json", "format", "beautify", "minify", "validate", "pretty"],
};

export const SAMPLE_JSON = '{"name":"DevToolkit","version":"1.0.0","tools":["json","base64","hash"],"private":false,"author":{"name":"Afdhal","org":"DHA Production"}}';

/** Converts a character offset to a 1-based line and column. */
export function positionToLineColumn(text, position) {
  const before = text.slice(0, position);
  const lines = before.split("\n");
  return { line: lines.length, column: lines[lines.length - 1].length + 1 };
}

/** Parses JSON and returns a helpful error (with line and column when known). */
export function parseJson(text) {
  const sizeError = checkText(text);
  if (sizeError) return fail(sizeError);
  if (isBlank(text)) return fail("Input is empty. Paste some JSON first.");
  try {
    return ok(JSON.parse(text));
  } catch (error) {
    let message = String(error.message).replace(/\s+in JSON at position \d+/, "");
    if (!/line \d+ column \d+/.test(message)) {
      const match = /position (\d+)/.exec(error.message);
      if (match) {
        const { line, column } = positionToLineColumn(text, Number(match[1]));
        message += ` (line ${line}, column ${column})`;
      }
    }
    return fail(`Invalid JSON: ${message}`);
  }
}

export function formatJson(text, indent = 2) {
  if (indent !== 2 && indent !== 4) return fail("Indentation must be 2 or 4 spaces.");
  const parsed = parseJson(text);
  return parsed.ok ? ok(JSON.stringify(parsed.value, null, indent)) : parsed;
}

export function minifyJson(text) {
  const parsed = parseJson(text);
  return parsed.ok ? ok(JSON.stringify(parsed.value)) : parsed;
}

export function validateJson(text) {
  const parsed = parseJson(text);
  if (!parsed.ok) return parsed;
  const type = Array.isArray(parsed.value) ? "array" : parsed.value === null ? "null" : typeof parsed.value;
  return ok(`Valid JSON (${type}).`);
}

export function mount(container, ctx) {
  const status = statusLine();
  let indent = ctx.storage.get("jsonIndent");

  const input = textArea({ label: "JSON input", placeholder: '{"hello": "world"}', rows: 16 });
  const output = textArea({ label: "Result", readOnly: true, rows: 16 });

  const run = (fn, { writeOutput = true, message } = {}) => {
    const result = fn(input.input.value);
    if (!result.ok) {
      if (writeOutput) output.input.value = "";
      status.error(result.error);
      return;
    }
    if (writeOutput) output.input.value = result.value;
    status.ok(message ?? result.value);
  };

  const indentSelect = selectField({
    label: "Indentation",
    options: [[2, "2 spaces"], [4, "4 spaces"]],
    value: indent,
    onChange: (event) => {
      indent = Number(event.target.value);
      ctx.storage.set("jsonIndent", indent);
    },
  });

  container.append(
    toolbar(
      indentSelect.root,
      actionButton({ label: "Format", iconName: "play", variant: "primary", primary: true, onClick: () => run((t) => formatJson(t, indent), { message: "Formatted successfully." }) }),
      actionButton({ label: "Minify", onClick: () => run(minifyJson, { message: "Minified successfully." }) }),
      actionButton({ label: "Validate", iconName: "check", onClick: () => run(validateJson, { writeOutput: false }) }),
      actionButton({ label: "Sample", onClick: () => { input.input.value = SAMPLE_JSON; status.info("Sample loaded. Press Format."); } }),
      actionButton({ label: "Clear", iconName: "trash", variant: "ghost", onClick: () => { input.input.value = ""; output.input.value = ""; status.clear(); input.input.focus(); } }),
    ),
    status.el,
    h(
      "div",
      { class: "tool-grid" },
      panel({ title: "Input", children: [input.root] }),
      panel({
        title: "Output",
        actions: [copyButton(() => output.input.value, ctx), downloadButton(() => output.input.value, "data.json", ctx, { mime: "application/json" })],
        children: [output.root],
      }),
    ),
  );
}
