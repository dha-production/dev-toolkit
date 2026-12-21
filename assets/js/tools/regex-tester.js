/**
 * regex-tester.js — Regular expression tester with Web Worker timeout protection.
 */
import { h, debounce } from "../core/dom.js";
import { LIMITS, checkText, fail, ok } from "../core/validation.js";
import { actionButton, checkboxField, emptyState, noteBox, panel, statusLine, textArea, textField, toolbar } from "../components/tool-ui.js";

export const meta = {
  id: "regex-tester",
  title: "Regular Expression Tester",
  description: "Test regular expressions with flags, match highlighting and capture groups inside a timed Web Worker.",
  category: "text",
  icon: "regex",
  keywords: ["regex", "regexp", "regular expression", "match", "groups", "flags", "pattern"],
};

export const ALLOWED_FLAGS = Object.freeze(["g", "i", "m", "s", "u"]);
const WORKER_URL = new URL("../workers/regex.worker.js", import.meta.url);

export const SAMPLE_PATTERN = "(?<user>[a-zA-Z0-9._%+-]+)@(?<domain>[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})";
export const SAMPLE_TEXT = "Contact afdhal@dhaproduction.com or support@example.org for details.\nInvalid: not-an-email@";

export function validateRegexInputs(pattern, flags = "", text = "") {
  const patternError = checkText(pattern, LIMITS.maxRegexPatternChars);
  if (patternError) return fail(`Pattern error: ${patternError}`);
  const textError = checkText(text, LIMITS.maxRegexTextChars);
  if (textError) return fail(`Test string error: ${textError}`);
  if (typeof flags !== "string") return fail("Flags must be text.");
  const seen = new Set();
  for (const ch of flags) {
    if (!ALLOWED_FLAGS.includes(ch)) return fail(`Unsupported flag "${ch}". Allowed: g, i, m, s, u.`);
    if (seen.has(ch)) return fail(`Duplicate flag "${ch}".`);
    seen.add(ch);
  }
  return ok(true);
}

/**
 * Slices `text` into alternating plain and matched segments for safe DOM rendering.
 * Never uses innerHTML.
 */
export function buildHighlightSegments(text, matches) {
  if (!matches || matches.length === 0) return [{ text, match: false }];
  const segments = [];
  let cursor = 0;

  for (let i = 0; i < matches.length; i++) {
    const m = matches[i];
    if (m.index < cursor) continue;
    if (m.index > cursor) {
      segments.push({ text: text.slice(cursor, m.index), match: false });
    }
    const end = m.index + m.length;
    segments.push({ text: text.slice(m.index, end), match: true, index: i + 1, empty: m.length === 0 });
    cursor = end;
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), match: false });
  }
  return segments;
}

/**
 * Evaluates a regular expression inside a dedicated worker with a timeout.
 * Works in browsers (Web Worker) and Node.js (worker_threads).
 */
export async function runRegexWithTimeout(pattern, flags = "g", text = "", { timeoutMs = 1500, maxMatches = 5000 } = {}) {
  const check = validateRegexInputs(pattern, flags, text);
  if (!check.ok) return check;
  if (pattern === "") return ok({ matches: [], truncated: false });

  // Browser Web Worker path
  if (typeof Worker === "function") {
    return new Promise((resolve) => {
      let settled = false;
      const worker = new Worker(WORKER_URL);

      const finish = (result) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        worker.terminate();
        resolve(result);
      };

      const timer = setTimeout(() => {
        finish(fail(`Regular expression timed out after ${timeoutMs} ms (possible catastrophic backtracking).`));
      }, timeoutMs);

      worker.onmessage = (event) => finish(event.data);
      worker.onerror = (event) => finish(fail(`Worker error: ${event.message || "failed to evaluate regex."}`));
      worker.postMessage({ pattern, flags, text, maxMatches });
    });
  }

  // Node.js worker_threads path (for automated unit tests)
  const { Worker: NodeWorker } = await import("node:worker_threads");
  return new Promise((resolve) => {
    let settled = false;
    const worker = new NodeWorker(WORKER_URL);

    const finish = (result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      worker.terminate();
      resolve(result);
    };

    const timer = setTimeout(() => {
      finish(fail(`Regular expression timed out after ${timeoutMs} ms (possible catastrophic backtracking).`));
    }, timeoutMs);

    worker.on("message", (data) => finish(data));
    worker.on("error", (error) => finish(fail(`Worker error: ${error.message}`)));
    worker.postMessage({ pattern, flags, text, maxMatches });
  });
}

export function mount(container) {
  const status = statusLine();
  const patternField = textField({ label: "Pattern", value: SAMPLE_PATTERN, placeholder: "e.g. \\b\\w+@\\w+\\.\\w+\\b" });
  const testInput = textArea({ label: "Test string", rows: 8, placeholder: "Paste text to test against…" });
  testInput.input.value = SAMPLE_TEXT;

  const flagDescriptions = {
    g: "g (global)",
    i: "i (ignore case)",
    m: "m (multiline)",
    s: "s (dotAll)",
    u: "u (unicode)",
  };
  const flagBoxes = ALLOWED_FLAGS.map((flag) => {
    const box = checkboxField({ label: flagDescriptions[flag], checked: flag === "g" });
    return { flag, ...box };
  });

  const badge = h("span", { class: "badge" }, "0 matches");
  const highlightBox = h("div", { class: "regex-output mono", role: "region", "aria-label": "Highlighted matches" });
  const groupsBox = h("div", { class: "groups-wrap" });

  let runCounter = 0;
  let activeAbort = false;

  const getFlags = () => flagBoxes.filter((b) => b.input.checked).map((b) => b.flag).join("");

  const renderMatches = (text, matches, truncated) => {
    highlightBox.replaceChildren();
    groupsBox.replaceChildren();

    badge.textContent = `${matches.length} match${matches.length === 1 ? "" : "es"}${truncated ? " (capped)" : ""}`;

    if (matches.length === 0) {
      highlightBox.textContent = text || "";
      groupsBox.append(emptyState("No matches found."));
      return;
    }

    const segments = buildHighlightSegments(text, matches);
    for (const seg of segments) {
      if (seg.match) {
        highlightBox.append(
          h(
            "mark",
            { class: `regex-mark${seg.empty ? " regex-mark--empty" : ""}`, title: `Match #${seg.index}` },
            seg.empty ? "∅" : seg.text,
          ),
        );
      } else {
        highlightBox.append(document.createTextNode(seg.text));
      }
    }

    const tbody = h("tbody");
    const displayLimit = Math.min(matches.length, 100);
    for (let i = 0; i < displayLimit; i++) {
      const m = matches[i];
      const groupParts = [];
      m.groups.forEach((g, idx) => groupParts.push(`$${idx + 1}: ${g === null ? "(unmatched)" : JSON.stringify(g)}`));
      if (m.namedGroups) {
        Object.entries(m.namedGroups).forEach(([k, v]) => groupParts.push(`${k}: ${v === undefined ? "(unmatched)" : JSON.stringify(v)}`));
      }
      tbody.append(
        h(
          "tr",
          {},
          h("td", { class: "mono" }, `#${i + 1}`),
          h("td", { class: "mono" }, `${m.index}–${m.index + m.length}`),
          h("td", { class: "mono" }, m.value === "" ? "∅ (empty)" : m.value),
          h("td", { class: "mono" }, groupParts.length ? groupParts.join(" · ") : "—"),
        ),
      );
    }

    const table = h(
      "table",
      { class: "groups-table" },
      h("thead", {}, h("tr", {}, h("th", {}, "#"), h("th", {}, "Range"), h("th", {}, "Match"), h("th", {}, "Capture groups"))),
      tbody,
    );
    groupsBox.append(table);
    if (matches.length > displayLimit) {
      groupsBox.append(h("p", { class: "field__hint" }, `Showing the first ${displayLimit} of ${matches.length} matches.`));
    }
  };

  const evaluate = async () => {
    const id = ++runCounter;
    const pattern = patternField.input.value;
    const flags = getFlags();
    const text = testInput.input.value;

    if (pattern === "") {
      status.info("Enter a regular expression pattern.");
      renderMatches(text, [], false);
      return;
    }

    status.info("Evaluating…");
    const result = await runRegexWithTimeout(pattern, flags, text, { timeoutMs: 1500 });
    if (activeAbort || id !== runCounter) return;

    if (!result.ok) {
      badge.textContent = "Error";
      highlightBox.textContent = text;
      groupsBox.replaceChildren(emptyState("Fix the pattern or simplify it to see matches."));
      status.error(result.error);
      return;
    }

    renderMatches(text, result.value.matches, result.value.truncated);
    status.ok(result.value.truncated ? "Matches found (output capped at 5,000)." : `Found ${result.value.matches.length} match${result.value.matches.length === 1 ? "" : "es"}.`);
  };

  const debouncedEvaluate = debounce(evaluate, 220);
  patternField.input.addEventListener("input", debouncedEvaluate);
  testInput.input.addEventListener("input", debouncedEvaluate);
  flagBoxes.forEach((b) => b.input.addEventListener("change", evaluate));

  container.append(
    toolbar(
      actionButton({ label: "Test regex", iconName: "play", variant: "primary", primary: true, onClick: evaluate }),
      actionButton({
        label: "Sample",
        onClick: () => {
          patternField.input.value = SAMPLE_PATTERN;
          testInput.input.value = SAMPLE_TEXT;
          flagBoxes.forEach((b) => (b.input.checked = b.flag === "g"));
          evaluate();
        },
      }),
      actionButton({
        label: "Clear",
        iconName: "trash",
        variant: "ghost",
        onClick: () => {
          patternField.input.value = "";
          testInput.input.value = "";
          status.clear();
          renderMatches("", [], false);
          patternField.input.focus();
        },
      }),
    ),
    panel({
      title: "Pattern & Flags",
      children: [patternField.root, h("div", { class: "flags-row", role: "group", "aria-label": "Regex flags" }, flagBoxes.map((b) => b.root))],
    }),
    status.el,
    h(
      "div",
      { class: "tool-grid" },
      panel({ title: "Test String", children: [testInput.root] }),
      panel({ title: "Highlighted Matches", actions: [badge], children: [highlightBox] }),
    ),
    panel({ title: "Matches & Capture Groups", children: [groupsBox] }),
    noteBox("Regular expressions run in an isolated Web Worker with a 1.5-second timeout so pathological backtracking cannot freeze your browser tab."),
  );

  evaluate();

  return () => {
    activeAbort = true;
    debouncedEvaluate.cancel();
  };
}
