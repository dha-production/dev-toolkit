/**
 * sidebar.js
 * Responsive collapsible sidebar navigation + mobile drawer controller.
 */
import { h } from "../core/dom.js";
import { icon } from "../core/icons.js";
import { CATEGORIES, TOOL_BY_ID } from "../tools/index.js";

export function createSidebar({ sidebarEl, backdropEl, shellEl, mobileToggleBtn, collapseBtn, storage }) {
  const links = new Map();
  let favCountEl = null;

  function navLink(href, iconName, label, key, badge = null) {
    const link = h(
      "a",
      {
        href,
        class: "nav-link",
        title: label,
        "data-nav": key,
        onclick: () => closeMobile(),
      },
      icon(iconName),
      h("span", { class: "nav-link__label" }, label),
      badge,
    );
    links.set(key, link);
    return link;
  }

  function build() {
    favCountEl = h("span", { class: "nav-badge", "aria-label": "Favorites count" }, "0");

    const nav = h(
      "nav",
      { class: "sidebar__nav", "aria-label": "Main navigation" },
      h(
        "div",
        { class: "nav-group" },
        h("p", { class: "nav-group__title" }, "Workspace"),
        navLink("#/overview", "home", "Overview", "overview"),
        navLink("#/favorites", "star", "Favorites", "favorites", favCountEl),
        navLink("#/recent", "clock", "Recently Used", "recent"),
      ),
      h(
        "div",
        { class: "nav-group" },
        h("p", { class: "nav-group__title" }, "Categories"),
        ...CATEGORIES.map((cat) => navLink(`#/category/${cat.id}`, cat.icon, cat.title, `category:${cat.id}`)),
      ),
      h(
        "div",
        { class: "nav-group nav-group--bottom" },
        h("p", { class: "nav-group__title" }, "System"),
        navLink("#/settings", "settings", "Settings", "settings"),
        navLink("#/about", "info", "About", "about"),
      ),
    );

    const footer = h(
      "div",
      { class: "sidebar__footer" },
      h(
        "p",
        { class: "sidebar__privacy" },
        icon("lock"),
        h("span", {}, "100% local in your browser"),
      ),
    );

    sidebarEl.replaceChildren(nav, footer);
    applyCollapsed(storage.get("sidebarCollapsed"));
  }

  function applyCollapsed(collapsed) {
    shellEl.dataset.sidebarCollapsed = String(Boolean(collapsed));
    if (collapseBtn) {
      collapseBtn.setAttribute("aria-expanded", String(!collapsed));
      collapseBtn.setAttribute("aria-label", collapsed ? "Expand sidebar" : "Collapse sidebar");
      collapseBtn.setAttribute("title", collapsed ? "Expand sidebar (Alt+B)" : "Collapse sidebar (Alt+B)");
    }
  }

  function toggleCollapsed() {
    const next = !storage.get("sidebarCollapsed");
    storage.set("sidebarCollapsed", next);
    applyCollapsed(next);
    return next;
  }

  function openMobile() {
    shellEl.classList.add("is-mobile-open");
    backdropEl.hidden = false;
    mobileToggleBtn?.setAttribute("aria-expanded", "true");
    sidebarEl.querySelector("a")?.focus();
  }

  function closeMobile() {
    shellEl.classList.remove("is-mobile-open");
    backdropEl.hidden = true;
    mobileToggleBtn?.setAttribute("aria-expanded", "false");
  }

  function toggleMobile() {
    if (shellEl.classList.contains("is-mobile-open")) closeMobile();
    else openMobile();
  }

  function setActive(route) {
    let activeKey = route.view;
    if (route.view === "category") activeKey = `category:${route.id}`;
    else if (route.view === "tool") {
      const cat = TOOL_BY_ID[route.id]?.category;
      activeKey = cat ? `category:${cat}` : "overview";
    }
    for (const [key, link] of links.entries()) {
      if (key === activeKey) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
  }

  function updateCounts() {
    const count = storage.get("favorites").length;
    if (favCountEl) {
      favCountEl.textContent = String(count);
      favCountEl.hidden = count === 0;
    }
  }

  mobileToggleBtn?.addEventListener("click", toggleMobile);
  collapseBtn?.addEventListener("click", toggleCollapsed);
  backdropEl?.addEventListener("click", closeMobile);

  build();
  updateCounts();

  return { setActive, updateCounts, toggleCollapsed, closeMobile, openMobile, isMobileOpen: () => shellEl.classList.contains("is-mobile-open"), applyCollapsed };
}
