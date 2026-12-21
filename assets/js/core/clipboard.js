/**
 * clipboard.js
 * Copies text to the clipboard. Returns true on success, false otherwise.
 * The text is never logged or stored.
 */

export async function copyText(text, env = {}) {
  const clipboard = env.clipboard ?? globalThis.navigator?.clipboard;
  if (typeof text !== "string" || text === "") return false;

  if (clipboard && typeof clipboard.writeText === "function") {
    try {
      await clipboard.writeText(text);
      return true;
    } catch {
      /* fall through to the legacy method */
    }
  }
  return legacyCopy(text, env.document ?? globalThis.document);
}

/** execCommand fallback for older browsers or restricted contexts. */
function legacyCopy(text, doc) {
  if (!doc || typeof doc.execCommand !== "function") return false;
  const area = doc.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.className = "visually-hidden";
  doc.body.appendChild(area);
  area.select();
  let success = false;
  try {
    success = doc.execCommand("copy");
  } catch {
    success = false;
  }
  area.remove();
  return success;
}
