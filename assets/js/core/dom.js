/**
 * dom.js
 * Safe DOM helpers. Elements are built with createElement/textContent, so user data
 * is never interpreted as HTML. Do not use innerHTML for untrusted input.
 */

const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * Creates an element.
 *   h("button", { class: "btn", onclick: fn, "aria-label": "Copy" }, "Copy")
 * Children may be strings, nodes, arrays, or null/false (ignored).
 */
export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs ?? {})) {
    if (value === null || value === undefined || value === false) continue;
    if (name.startsWith("on") && typeof value === "function") {
      el.addEventListener(name.slice(2).toLowerCase(), value);
    } else if (name === "class") {
      el.className = value;
    } else if (name === "text") {
      el.textContent = value;
    } else if (value === true) {
      el.setAttribute(name, "");
    } else {
      el.setAttribute(name, String(value));
    }
  }
  append(el, children);
  return el;
}

export function append(parent, children) {
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    parent.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return parent;
}

/** Removes all children of an element. */
export function clear(el) {
  el.replaceChildren();
  return el;
}

/** Builds an inline SVG icon from an array of path strings. */
export function svg(paths, className = "icon") {
  const el = document.createElementNS(SVG_NS, "svg");
  el.setAttribute("viewBox", "0 0 24 24");
  el.setAttribute("class", className);
  el.setAttribute("aria-hidden", "true");
  el.setAttribute("focusable", "false");
  for (const d of paths) {
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", d);
    el.append(path);
  }
  return el;
}

/** Debounce helper for live-updating tools. */
export function debounce(fn, wait = 200) {
  let timer = null;
  const wrapped = (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
  wrapped.cancel = () => clearTimeout(timer);
  return wrapped;
}
