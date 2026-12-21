/**
 * search.js
 * Accessible global tool search popover + keyboard shortcut bindings.
 */
import { h } from "../core/dom.js";
import { icon } from "../core/icons.js";
import { CATEGORY_BY_ID, searchTools } from "../tools/index.js";

export function createGlobalSearch({ inputEl, resultsEl, navigate, onToggleTheme, onToggleSidebar, onEscape }) {
  let matches = [];
  let activeIndex = -1;

  function close() {
    resultsEl.hidden = true;
    resultsEl.replaceChildren();
    inputEl.setAttribute("aria-expanded", "false");
    inputEl.removeAttribute("aria-activedescendant");
    activeIndex = -1;
  }

  function openTool(tool) {
    if (!tool) return;
    inputEl.value = "";
    close();
    navigate(`#/tool/${tool.id}`);
  }

  function highlight(index) {
    const items = Array.from(resultsEl.querySelectorAll(".search-item"));
    items.forEach((el, idx) => {
      const selected = idx === index;
      el.setAttribute("aria-selected", String(selected));
      el.classList.toggle("is-active", selected);
      if (selected) {
        inputEl.setAttribute("aria-activedescendant", el.id);
        el.scrollIntoView({ block: "nearest" });
      }
    });
    activeIndex = index;
  }

  function render() {
    const query = inputEl.value.trim();
    if (!query) {
      close();
      return;
    }

    matches = searchTools(query);
    resultsEl.replaceChildren();

    if (matches.length === 0) {
      resultsEl.append(h("div", { class: "search-empty" }, `No tools match “${query}”.`));
      resultsEl.hidden = false;
      inputEl.setAttribute("aria-expanded", "true");
      activeIndex = -1;
      return;
    }

    matches.forEach((tool, idx) => {
      const category = CATEGORY_BY_ID[tool.category]?.shortTitle ?? "";
      const item = h(
        "button",
        {
          type: "button",
          id: `search-opt-${tool.id}`,
          role: "option",
          "aria-selected": "false",
          class: "search-item",
          onmousedown: (event) => event.preventDefault(),
          onclick: () => openTool(tool),
        },
        icon(tool.icon),
        h(
          "span",
          { class: "search-item__text" },
          h("span", { class: "search-item__title" }, tool.title),
          h("span", { class: "search-item__desc" }, tool.description),
        ),
        h("span", { class: "pill pill--sm" }, category),
      );
      resultsEl.append(item);
      if (idx === 0) activeIndex = 0;
    });

    resultsEl.hidden = false;
    inputEl.setAttribute("aria-expanded", "true");
    highlight(0);
  }

  inputEl.addEventListener("input", render);
  inputEl.addEventListener("focus", () => {
    if (inputEl.value.trim()) render();
  });
  inputEl.addEventListener("blur", () => {
    setTimeout(close, 120);
  });

  inputEl.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" && !resultsEl.hidden && matches.length) {
      event.preventDefault();
      highlight((activeIndex + 1) % matches.length);
    } else if (event.key === "ArrowUp" && !resultsEl.hidden && matches.length) {
      event.preventDefault();
      highlight((activeIndex - 1 + matches.length) % matches.length);
    } else if (event.key === "Enter" && !resultsEl.hidden && activeIndex >= 0 && matches[activeIndex]) {
      event.preventDefault();
      openTool(matches[activeIndex]);
    } else if (event.key === "Escape") {
      event.preventDefault();
      close();
      inputEl.blur();
    }
  });

  document.addEventListener("keydown", (event) => {
    const target = event.target;
    const isTyping = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable);

    // Ctrl+K or Cmd+K focuses global search from anywhere
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      inputEl.focus();
      inputEl.select();
      return;
    }

    if (event.key === "Escape") {
      if (!resultsEl.hidden) close();
      else onEscape?.();
      return;
    }

    if (isTyping) return;

    if (event.key === "/") {
      event.preventDefault();
      inputEl.focus();
    } else if (event.altKey && event.key.toLowerCase() === "h") {
      event.preventDefault();
      navigate("#/overview");
    } else if (event.altKey && event.key.toLowerCase() === "t") {
      event.preventDefault();
      onToggleTheme?.();
    } else if (event.altKey && event.key.toLowerCase() === "b") {
      event.preventDefault();
      onToggleSidebar?.();
    }
  });

  return { focus: () => inputEl.focus(), close };
}
