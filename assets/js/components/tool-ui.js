/**
 * tool-ui.js
 * Small reusable UI building blocks shared by every tool (DRY).
 * All text is inserted with textContent, never as HTML.
 */
import { h } from "../core/dom.js";
import { icon } from "../core/icons.js";

let counter = 0;
export const uid = (prefix = "f") => `${prefix}-${++counter}`;

export function actionButton({ label, iconName, variant = "secondary", onClick, primary = false, title, disabled = false }) {
  return h(
    "button",
    {
      type: "button",
      class: `btn btn--${variant}`,
      onclick: onClick,
      title,
      "data-primary": primary ? "true" : null,
      disabled,
    },
    iconName ? icon(iconName) : null,
    h("span", {}, label),
  );
}

/** Label + control wrapper. */
function fieldShell(label, id, control, hint) {
  return h(
    "div",
    { class: "field" },
    h("label", { class: "field__label", for: id }, label),
    control,
    hint ? h("p", { class: "field__hint" }, hint) : null,
  );
}

export function textArea({ label, placeholder = "", readOnly = false, rows = 12, onInput, hint, spellcheck = false }) {
  const id = uid("ta");
  const input = h("textarea", {
    id,
    class: "textarea",
    rows,
    placeholder,
    readonly: readOnly,
    spellcheck: String(spellcheck),
    autocomplete: "off",
    autocapitalize: "off",
    oninput: onInput,
  });
  return { root: fieldShell(label, id, input, hint), input };
}

export function textField({ label, type = "text", value = "", placeholder = "", onInput, hint, attrs = {} }) {
  const id = uid("in");
  const input = h("input", { id, class: "input", type, value, placeholder, autocomplete: "off", spellcheck: "false", oninput: onInput, ...attrs });
  return { root: fieldShell(label, id, input, hint), input };
}

export function selectField({ label, options, value, onChange, hint }) {
  const id = uid("sel");
  const select = h(
    "select",
    { id, class: "select", onchange: onChange },
    options.map(([val, text]) => h("option", { value: val, selected: String(val) === String(value) }, text)),
  );
  return { root: fieldShell(label, id, select, hint), select };
}

export function checkboxField({ label, checked = false, onChange }) {
  const id = uid("cb");
  const input = h("input", { id, type: "checkbox", class: "checkbox", checked, onchange: onChange });
  const root = h("div", { class: "check" }, input, h("label", { for: id }, label));
  return { root, input };
}

/** A card-like panel with a heading and optional header actions. */
export function panel({ title, actions = [], children = [], className = "" }) {
  return h(
    "section",
    { class: `panel ${className}`.trim() },
    h("header", { class: "panel__header" }, h("h2", { class: "panel__title" }, title), h("div", { class: "panel__actions" }, actions)),
    h("div", { class: "panel__body" }, children),
  );
}

export const toolbar = (...nodes) => h("div", { class: "toolbar" }, nodes);

/** Live status message (success / error / info) read by screen readers. */
export function statusLine() {
  const el = h("p", { class: "status", role: "status", "aria-live": "polite" });
  const set = (type, message) => {
    el.className = message ? `status status--${type}` : "status";
    el.textContent = message ?? "";
  };
  return { el, ok: (m) => set("success", m), error: (m) => set("error", m), info: (m) => set("info", m), clear: () => set("info", "") };
}

export const noteBox = (text, variant = "info") => h("p", { class: `note note--${variant}` }, icon(variant === "warning" ? "alert" : "info"), h("span", {}, text));

export function emptyState(text) {
  return h("div", { class: "empty" }, icon("file"), h("p", {}, text));
}

export function copyButton(getText, ctx, label = "Copy") {
  return actionButton({
    label,
    iconName: "copy",
    onClick: () => ctx.copy(getText()),
    title: "Copy to clipboard",
  });
}

export function downloadButton(getText, filename, ctx, { mime = "text/plain", label = "Download" } = {}) {
  return actionButton({
    label,
    iconName: "download",
    onClick: () => {
      const text = getText();
      if (!text) return ctx.notify("Nothing to download yet.", "info");
      ctx.download(filename, text, mime);
    },
  });
}
