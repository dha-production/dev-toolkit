/**
 * url-converter.js — URL (percent) encoding with encodeURIComponent.
 */
import { h } from "../core/dom.js";
import { checkText, fail, ok } from "../core/validation.js";
import { actionButton, checkboxField, copyButton, noteBox, panel, statusLine, textArea, toolbar } from "../components/tool-ui.js";

export const meta = {
  id: "url-converter",
  title: "URL Encoder & Decoder",
  description: "Percent-encode or decode URL components safely.",
  category: "encoding",
  icon: "link",
  keywords: ["url", "uri", "percent", "encode", "decode", "encodeuricomponent", "query"],
};

export function encodeUrl(text) {
  const sizeError = checkText(text);
  if (sizeError) return fail(sizeError);
  try {
    return ok(encodeURIComponent(text));
  } catch {
    // Happens for lone surrogate characters (invalid Unicode).
    return fail("Cannot encode: the text contains an invalid Unicode character.");
  }
}

/** @param {boolean} plusAsSpace  treat "+" as a space (form encoding). */
export function decodeUrl(text, plusAsSpace = false) {
  const sizeError = checkText(text);
  if (sizeError) return fail(sizeError);
  try {
    return ok(decodeURIComponent(plusAsSpace ? text.replace(/\+/g, " ") : text));
  } catch {
    return fail("Malformed URL encoding: a % sign is not followed by a valid UTF-8 sequence (for example %E0%A4%A).");
  }
}

export function mount(container, ctx) {
  const status = statusLine();
  const input = textArea({ label: "Input", placeholder: "hello world & café", rows: 12 });
  const output = textArea({ label: "Result", readOnly: true, rows: 12 });
  const plus = checkboxField({ label: "Treat “+” as a space when decoding" });

  const run = (fn, message) => {
    const result = fn(input.input.value);
    if (!result.ok) {
      output.input.value = "";
      return status.error(result.error);
    }
    output.input.value = result.value;
    status.ok(message);
  };

  container.append(
    toolbar(
      actionButton({ label: "Encode", variant: "primary", primary: true, iconName: "arrow", onClick: () => run(encodeUrl, "URL encoded.") }),
      actionButton({ label: "Decode", iconName: "swap", onClick: () => run((t) => decodeUrl(t, plus.input.checked), "URL decoded.") }),
      plus.root,
      actionButton({ label: "Clear", iconName: "trash", variant: "ghost", onClick: () => { input.input.value = ""; output.input.value = ""; status.clear(); input.input.focus(); } }),
    ),
    status.el,
    h("div", { class: "tool-grid" }, panel({ title: "Input", children: [input.root] }), panel({ title: "Output", actions: [copyButton(() => output.input.value, ctx)], children: [output.root] })),
    noteBox("Uses encodeURIComponent, which encodes every character except A–Z a–z 0–9 - _ . ! ~ * ' ( ). Encode individual values, not a whole URL."),
  );
}
