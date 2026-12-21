/**
 * uuid-generator.js — UUID version 4 generation.
 */
import { h } from "../core/dom.js";
import { LIMITS, fail, ok, parseIntInRange } from "../core/validation.js";
import { actionButton, copyButton, downloadButton, noteBox, panel, statusLine, textArea, textField, toolbar } from "../components/tool-ui.js";

export const meta = {
  id: "uuid-generator",
  title: "UUID Generator",
  description: "Generate random UUID v4 identifiers with a secure random source.",
  category: "security",
  icon: "uuid",
  keywords: ["uuid", "guid", "unique", "identifier", "v4", "random"],
};

export const UUID_V4_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

export const isUuidV4 = (value) => typeof value === "string" && UUID_V4_PATTERN.test(value);

/**
 * Generates one UUID v4. Uses crypto.randomUUID() when available, otherwise builds it
 * from crypto.getRandomValues() following RFC 4122 (version 4, variant 10xx).
 */
export function generateUuidV4(cryptoObj = globalThis.crypto) {
  if (!cryptoObj) throw new Error("Web Crypto API is not available.");
  if (typeof cryptoObj.randomUUID === "function") return cryptoObj.randomUUID();
  if (typeof cryptoObj.getRandomValues !== "function") throw new Error("Web Crypto API is not available.");
  const bytes = cryptoObj.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40; // version 4
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // variant 10xx
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function generateUuids(count, cryptoObj) {
  const n = parseIntInRange(count, 1, LIMITS.maxUuidCount);
  if (n === null) return fail(`Enter a whole number from 1 to ${LIMITS.maxUuidCount}.`);
  try {
    return ok(Array.from({ length: n }, () => generateUuidV4(cryptoObj)));
  } catch (error) {
    return fail(error.message);
  }
}

export function mount(container, ctx) {
  const status = statusLine();
  const count = textField({ label: "How many? (1–100)", type: "number", value: "1", attrs: { min: 1, max: LIMITS.maxUuidCount, inputmode: "numeric" } });
  const output = textArea({ label: "UUIDs", readOnly: true, rows: 12 });

  const generate = () => {
    const result = generateUuids(count.input.value);
    if (!result.ok) {
      status.error(result.error);
      return;
    }
    output.input.value = result.value.join("\n");
    status.ok(`Generated ${result.value.length} UUID${result.value.length === 1 ? "" : "s"}.`);
  };

  container.append(
    toolbar(count.root, actionButton({ label: "Generate", iconName: "play", variant: "primary", primary: true, onClick: generate })),
    status.el,
    panel({
      title: "Result",
      actions: [copyButton(() => output.input.value, ctx), downloadButton(() => output.input.value, "uuids.txt", ctx)],
      children: [output.root],
    }),
    noteBox("UUID v4 values are random. They are good identifiers, but they are not secrets: do not use them as passwords or access tokens."),
  );
  generate();
}
