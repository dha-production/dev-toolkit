/**
 * notifications.js
 * Animated toast notifications. Messages are inserted as text (never as HTML).
 */
import { h } from "./dom.js";
import { icon } from "./icons.js";

const ICON_FOR = { success: "check", error: "alert", info: "info" };

export function createNotifier(container, { duration = 3200 } = {}) {
  container.setAttribute("role", "status");
  container.setAttribute("aria-live", "polite");

  return function notify(message, type = "info") {
    const toast = h(
      "div",
      { class: `toast toast--${type}` },
      icon(ICON_FOR[type] ?? "info"),
      h("span", { class: "toast__text" }, message),
    );
    container.append(toast);
    requestAnimationFrame(() => toast.classList.add("is-visible"));

    const remove = () => {
      toast.classList.remove("is-visible");
      setTimeout(() => toast.remove(), 250);
    };
    setTimeout(remove, duration);
    toast.addEventListener("click", remove);
    // Keep the stack small on repeated actions.
    while (container.children.length > 4) container.firstElementChild.remove();
  };
}
