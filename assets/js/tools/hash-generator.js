/**
 * hash-generator.js — SHA-256 / SHA-384 / SHA-512 using the Web Crypto API.
 */
import { h, debounce } from "../core/dom.js";
import { checkText, fail, ok } from "../core/validation.js";
import { copyButton, noteBox, panel, statusLine, textArea } from "../components/tool-ui.js";

export const meta = {
  id: "hash-generator",
  title: "Hash Generator",
  description: "Compute SHA-256, SHA-384 and SHA-512 hashes locally with Web Crypto.",
  category: "security",
  icon: "fingerprint",
  keywords: ["hash", "sha", "sha256", "sha-256", "sha512", "digest", "checksum", "crypto"],
};

export const ALGORITHMS = Object.freeze(["SHA-256", "SHA-384", "SHA-512"]);

const toHex = (buffer) => Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, "0")).join("");

/** @returns {Promise<{ok:boolean, value?:string, error?:string}>} lowercase hex digest. */
export async function computeHash(text, algorithm, cryptoObj = globalThis.crypto) {
  if (!ALGORITHMS.includes(algorithm)) return fail(`Unsupported algorithm: ${algorithm}`);
  const sizeError = checkText(text);
  if (sizeError) return fail(sizeError);
  if (!cryptoObj?.subtle) return fail("Web Crypto is not available. Use HTTPS or localhost.");
  const digest = await cryptoObj.subtle.digest(algorithm, new TextEncoder().encode(text));
  return ok(toHex(digest));
}

export async function computeAllHashes(text, cryptoObj) {
  const results = {};
  for (const algorithm of ALGORITHMS) {
    const result = await computeHash(text, algorithm, cryptoObj);
    if (!result.ok) return result;
    results[algorithm] = result.value;
  }
  return ok(results);
}

export function mount(container, ctx) {
  const status = statusLine();
  const input = textArea({ label: "Text to hash", placeholder: "Type or paste text…", rows: 8, hint: "Hashes update as you type. Text is encoded as UTF-8." });
  const outputs = {};

  const rows = ALGORITHMS.map((algorithm) => {
    const value = h("output", { class: "hash-value", tabindex: "0", "aria-label": `${algorithm} hash` }, "—");
    outputs[algorithm] = value;
    return h("div", { class: "hash-row" }, h("span", { class: "hash-row__name" }, algorithm), value, copyButton(() => (value.textContent === "—" ? "" : value.textContent), ctx, "Copy"));
  });

  const update = async () => {
    const text = input.input.value;
    const result = await computeAllHashes(text);
    if (!result.ok) {
      status.error(result.error);
      ALGORITHMS.forEach((a) => (outputs[a].textContent = "—"));
      return;
    }
    status.clear();
    ALGORITHMS.forEach((a) => (outputs[a].textContent = result.value[a]));
  };
  input.input.addEventListener("input", debounce(update, 150));

  container.append(
    status.el,
    h("div", { class: "stack" }, panel({ title: "Input", children: [input.root] }), panel({ title: "Hashes (hexadecimal)", children: [h("div", { class: "hash-list" }, rows)] })),
    noteBox("Hashing is not encryption: it is one-way and cannot be reversed. Fast hashes such as SHA-256 are not suitable for storing passwords directly. Use a dedicated password hashing function (Argon2, bcrypt or scrypt) with a unique salt.", "warning"),
  );
  update();
}
