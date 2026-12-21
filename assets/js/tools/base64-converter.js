/**
 * base64-converter.js — Base64 encode/decode with full UTF-8 support.
 */
import { h } from "../core/dom.js";
import { checkText, fail, ok } from "../core/validation.js";
import { actionButton, copyButton, panel, statusLine, textArea, toolbar } from "../components/tool-ui.js";

export const meta = {
  id: "base64-converter",
  title: "Base64 Encoder & Decoder",
  description: "Encode text to Base64 or decode Base64 back to text (UTF-8 safe).",
  category: "encoding",
  icon: "binary",
  keywords: ["base64", "encode", "decode", "utf-8", "atob", "btoa"],
};

const CHUNK = 0x8000;

function bytesToBinaryString(bytes) {
  let binary = "";
  for (let i = 0; i < bytes.length; i += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
  }
  return binary;
}

export function encodeBase64(text) {
  const sizeError = checkText(text);
  if (sizeError) return fail(sizeError);
  const bytes = new TextEncoder().encode(text);
  return ok(btoa(bytesToBinaryString(bytes)));
}

/** Accepts standard Base64 and the URL-safe alphabet. Whitespace is ignored. */
export function decodeBase64(text) {
  const sizeError = checkText(text);
  if (sizeError) return fail(sizeError);

  const cleaned = text.replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
  if (cleaned === "") return ok("");
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(cleaned)) {
    return fail("Invalid Base64: only A–Z, a–z, 0–9, +, / and = padding are allowed.");
  }
  const unpadded = cleaned.replace(/=+$/, "");
  if (unpadded.length % 4 === 1) return fail("Invalid Base64: the length is not valid.");
  const padded = unpadded + "=".repeat((4 - (unpadded.length % 4)) % 4);

  let binary;
  try {
    binary = atob(padded);
  } catch {
    return fail("Invalid Base64 data.");
  }
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  try {
    return ok(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    return fail("The decoded data is not valid UTF-8 text (it may be binary data).");
  }
}

export function mount(container, ctx) {
  const status = statusLine();
  const input = textArea({ label: "Input", placeholder: "Type text to encode, or paste Base64 to decode…", rows: 14 });
  const output = textArea({ label: "Result", readOnly: true, rows: 14 });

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
      actionButton({ label: "Encode", variant: "primary", primary: true, iconName: "arrow", onClick: () => run(encodeBase64, "Encoded to Base64.") }),
      actionButton({ label: "Decode", iconName: "swap", onClick: () => run(decodeBase64, "Decoded from Base64.") }),
      actionButton({ label: "Clear", iconName: "trash", variant: "ghost", onClick: () => { input.input.value = ""; output.input.value = ""; status.clear(); input.input.focus(); } }),
    ),
    status.el,
    h("div", { class: "tool-grid" }, panel({ title: "Input", children: [input.root] }), panel({ title: "Output", actions: [copyButton(() => output.input.value, ctx)], children: [output.root] })),
  );
}
