/**
 * regex.worker.js
 * Runs regular expression evaluation off the main thread so the caller can
 * terminate the worker if a pattern causes catastrophic backtracking (ReDoS).
 *
 * Works both as a browser Web Worker and as a Node.js worker_threads Worker.
 */

const ALLOWED_FLAGS = new Set(["g", "i", "m", "s", "u"]);
const DEFAULT_MAX_MATCHES = 5000;

function validateFlags(flags) {
  if (typeof flags !== "string") return "Flags must be text.";
  const seen = new Set();
  for (const ch of flags) {
    if (!ALLOWED_FLAGS.has(ch)) return `Unsupported regex flag: "${ch}". Allowed: g, i, m, s, u.`;
    if (seen.has(ch)) return `Duplicate regex flag: "${ch}".`;
    seen.add(ch);
  }
  return null;
}

function advanceZeroLength(text, index, unicode) {
  if (!unicode) return index + 1;
  const cp = text.codePointAt(index);
  return index + (cp !== undefined && cp > 0xffff ? 2 : 1);
}

function evaluateRegex({ pattern, flags = "", text = "", maxMatches = DEFAULT_MAX_MATCHES } = {}) {
  if (typeof pattern !== "string") return { ok: false, error: "Pattern must be text." };
  if (typeof text !== "string") return { ok: false, error: "Test string must be text." };
  const flagError = validateFlags(flags);
  if (flagError) return { ok: false, error: flagError };

  let regex;
  try {
    regex = new RegExp(pattern, flags);
  } catch (error) {
    return { ok: false, error: `Invalid regular expression: ${error.message}` };
  }

  const matches = [];
  let truncated = false;

  if (flags.includes("g")) {
    const unicode = flags.includes("u");
    let m;
    while ((m = regex.exec(text)) !== null) {
      if (matches.length >= maxMatches) {
        truncated = true;
        break;
      }
      matches.push({
        index: m.index,
        length: m[0].length,
        value: m[0],
        groups: m.slice(1).map((g) => (g === undefined ? null : g)),
        namedGroups: m.groups ? { ...m.groups } : null,
      });
      if (m[0].length === 0) {
        if (regex.lastIndex >= text.length) break;
        regex.lastIndex = advanceZeroLength(text, regex.lastIndex, unicode);
      }
    }
  } else {
    const m = regex.exec(text);
    if (m) {
      matches.push({
        index: m.index,
        length: m[0].length,
        value: m[0],
        groups: m.slice(1).map((g) => (g === undefined ? null : g)),
        namedGroups: m.groups ? { ...m.groups } : null,
      });
    }
  }

  return { ok: true, value: { matches, truncated } };
}

if (typeof self !== "undefined" && typeof self.postMessage === "function" && typeof self.document === "undefined") {
  self.onmessage = (event) => {
    self.postMessage(evaluateRegex(event.data));
  };
} else if (typeof process !== "undefined" && process.versions?.node) {
  import("node:worker_threads").then(({ parentPort }) => {
    if (parentPort) {
      parentPort.on("message", (data) => {
        parentPort.postMessage(evaluateRegex(data));
      });
    }
  });
}
