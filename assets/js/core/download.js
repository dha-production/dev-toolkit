/**
 * download.js
 * Saves text as a local file using a Blob. Nothing is uploaded anywhere.
 */

/** Makes a safe file name: letters, numbers, dot, dash and underscore only. */
export function safeFileName(name, fallback = "download.txt") {
  const cleaned = String(name ?? "").replace(/[^A-Za-z0-9._-]/g, "_").replace(/^\.+/, "");
  return cleaned || fallback;
}

export function downloadText(filename, text, mime = "text/plain") {
  const blob = new Blob([text], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = safeFileName(filename);
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
