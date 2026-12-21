/**
 * pages.js
 * View renderers for Dashboard (Overview), Favorites, Recently Used,
 * Categories, Tool Host, Settings, About, and Not Found.
 */
import { h } from "../core/dom.js";
import { icon } from "../core/icons.js";
import { actionButton, emptyState, noteBox, panel, selectField, toolbar } from "../components/tool-ui.js";
import { renderToolCard } from "../components/tool-card.js";
import { CATEGORIES, CATEGORY_BY_ID, TOOLS, TOOL_BY_ID, searchTools, toolsInCategory } from "../tools/index.js";

const REPO_URL = "https://github.com/dha-production/dev-toolkit";
const ORG_URL = "https://github.com/dha-production";
const PERSONAL_URL = "https://github.com/dhall-afdhal";
const WEBSITE_URL = "https://dhaproduction.com";
const PLANNED_DEMO_URL = "https://dha-production.github.io/dev-toolkit/";

function makeCard(tool, ctx) {
  return renderToolCard(tool, {
    isFavorite: ctx.storage.get("favorites").includes(tool.id),
    onToggleFavorite: (id) => ctx.toggleFavorite(id),
  });
}

function statCard(label, value, hint) {
  return h(
    "div",
    { class: "kpi-card" },
    h("span", { class: "kpi-card__label" }, label),
    h("strong", { class: "kpi-card__value" }, value),
    hint ? h("span", { class: "kpi-card__hint" }, hint) : null,
  );
}

function shortcutRow(keys, label) {
  return h(
    "div",
    { class: "shortcut-row" },
    h("span", { class: "shortcut-row__label" }, label),
    h("span", { class: "shortcut-row__keys" }, keys.map((k) => h("kbd", { class: "kbd" }, k))),
  );
}

export function renderOverview(container, ctx) {
  const favorites = ctx.storage.get("favorites").map((id) => TOOL_BY_ID[id]).filter(Boolean);
  const recent = ctx.storage.get("recent").map((id) => TOOL_BY_ID[id]).filter(Boolean);

  let selectedCategory = "all";
  let filterQuery = "";

  const searchInput = h("input", {
    type: "search",
    class: "input dashboard-search",
    placeholder: "Filter tools by name, category or keyword…",
    "aria-label": "Filter developer tools",
  });

  const grid = h("div", { class: "card-grid" });
  const countEl = h("span", { class: "badge" }, `${TOOLS.length} tools`);

  const filterBtns = new Map();

  function refreshGrid() {
    const base = searchTools(filterQuery);
    const list = selectedCategory === "all" ? base : base.filter((t) => t.category === selectedCategory);
    grid.replaceChildren();
    countEl.textContent = `${list.length} tool${list.length === 1 ? "" : "s"}`;
    if (list.length === 0) {
      grid.append(emptyState("No tools match your current filter."));
    } else {
      list.forEach((tool) => grid.append(makeCard(tool, ctx)));
    }
    for (const [id, btn] of filterBtns.entries()) {
      btn.setAttribute("aria-pressed", String(id === selectedCategory));
      btn.classList.toggle("is-active", id === selectedCategory);
    }
  }

  searchInput.addEventListener("input", () => {
    filterQuery = searchInput.value;
    refreshGrid();
  });

  const filterRow = h("div", { class: "filter-pills", role: "group", "aria-label": "Filter by category" });
  const addFilter = (id, label) => {
    const btn = h(
      "button",
      {
        type: "button",
        class: `filter-pill${id === "all" ? " is-active" : ""}`,
        "aria-pressed": String(id === "all"),
        onclick: () => {
          selectedCategory = id;
          refreshGrid();
        },
      },
      label,
    );
    filterBtns.set(id, btn);
    filterRow.append(btn);
  };
  addFilter("all", "All Tools");
  CATEGORIES.forEach((cat) => addFilter(cat.id, cat.shortTitle));

  const hero = h(
    "section",
    { class: "hero-banner" },
    h(
      "div",
      { class: "hero-banner__copy" },
      h("span", { class: "pill pill--accent" }, "DevToolkit v1.0.0 · Open Source"),
      h("h1", { class: "page-title" }, "All-in-One Developer Tools"),
      h("p", { class: "page-desc" }, "Twelve fast, privacy-first utilities for formatting, encoding, hashing, testing and converting — running 100% locally in your browser with zero tracking."),
      h(
        "div",
        { class: "hero-banner__actions" },
        h("a", { href: "#/tool/json-formatter", class: "btn btn--primary" }, icon("braces"), h("span", {}, "Open JSON Formatter")),
        h("a", { href: REPO_URL, target: "_blank", rel: "noopener noreferrer", class: "btn btn--secondary" }, icon("github"), h("span", {}, "GitHub Repository")),
      ),
    ),
  );

  const kpis = h(
    "section",
    { class: "kpi-grid", "aria-label": "Toolkit summary" },
    statCard("Available Tools", String(TOOLS.length), "Zero external API calls"),
    statCard("Categories", String(CATEGORIES.length), "Organized by workflow"),
    statCard("Favorites", String(favorites.length), "Saved in this browser"),
    statCard("Processing", "100% Local", "Inputs are never stored"),
  );

  const quickSections = [];
  if (favorites.length > 0) {
    quickSections.push(
      h(
        "section",
        { class: "dashboard-section" },
        h(
          "div",
          { class: "section-head" },
          h("h2", { class: "section-title" }, icon("star"), "Quick Access · Favorites"),
          h("a", { href: "#/favorites", class: "text-link" }, "View all"),
        ),
        h("div", { class: "card-grid" }, favorites.slice(0, 4).map((t) => makeCard(t, ctx))),
      ),
    );
  }

  if (recent.length > 0) {
    quickSections.push(
      h(
        "section",
        { class: "dashboard-section" },
        h(
          "div",
          { class: "section-head" },
          h("h2", { class: "section-title" }, icon("clock"), "Recently Used"),
          h("a", { href: "#/recent", class: "text-link" }, "View history"),
        ),
        h("div", { class: "card-grid" }, recent.slice(0, 4).map((t) => makeCard(t, ctx))),
      ),
    );
  }

  const catalog = h(
    "section",
    { class: "dashboard-section" },
    h(
      "div",
      { class: "section-head" },
      h("h2", { class: "section-title" }, "Explore Developer Tools"),
      countEl,
    ),
    h("div", { class: "catalog-controls" }, searchInput, filterRow),
    grid,
  );

  const infoGrid = h(
    "div",
    { class: "info-grid" },
    panel({
      title: "Privacy & Local Processing",
      children: [
        h("p", { class: "prose" }, "Every transformation runs inside your browser using native Web APIs. Your JSON, Base64 strings, text, hashes, and Markdown never leave your device."),
        h("p", { class: "prose" }, "Local Storage stores only your theme preference, favorite tool IDs, recently used tool IDs, sidebar state, and JSON indent preference."),
        h("a", { href: "#/about", class: "text-link" }, "Learn more about DevToolkit"),
      ],
    }),
    panel({
      title: "Keyboard Shortcuts",
      children: [
        h(
          "div",
          { class: "shortcut-list" },
          shortcutRow(["Ctrl", "K"], "Open global search"),
          shortcutRow(["/"], "Focus search"),
          shortcutRow(["Alt", "H"], "Go to Overview"),
          shortcutRow(["Alt", "T"], "Toggle dark / light theme"),
          shortcutRow(["Alt", "B"], "Collapse / expand sidebar"),
          shortcutRow(["Esc"], "Close search or drawer"),
        ),
      ],
    }),
  );

  container.append(hero, kpis, ...quickSections, catalog, infoGrid);
  refreshGrid();
}

export function renderFavorites(container, ctx) {
  const favorites = ctx.storage.get("favorites").map((id) => TOOL_BY_ID[id]).filter(Boolean);
  container.append(
    h(
      "header",
      { class: "page-header" },
      h("h1", { class: "page-title" }, "Favorites"),
      h("p", { class: "page-desc" }, "Tools you starred for quick access. Stored only as tool IDs in Local Storage."),
    ),
    favorites.length
      ? h("div", { class: "card-grid" }, favorites.map((t) => makeCard(t, ctx)))
      : h(
          "div",
          { class: "empty-card" },
          emptyState("You haven't starred any tools yet. Click the star icon on any tool card to pin it here."),
          h("a", { href: "#/overview", class: "btn btn--primary" }, "Browse tools"),
        ),
  );
}

export function renderRecent(container, ctx) {
  const recent = ctx.storage.get("recent").map((id) => TOOL_BY_ID[id]).filter(Boolean);
  container.append(
    h(
      "header",
      { class: "page-header page-header--split" },
      h(
        "div",
        {},
        h("h1", { class: "page-title" }, "Recently Used"),
        h("p", { class: "page-desc" }, "The last tools you opened. Only tool IDs are remembered — never your inputs."),
      ),
      recent.length
        ? actionButton({
            label: "Clear history",
            iconName: "trash",
            variant: "ghost",
            onClick: () => {
              ctx.storage.reset("recent");
              ctx.notify("Recently used history cleared.", "info");
              ctx.rerender();
            },
          })
        : null,
    ),
    recent.length
      ? h("div", { class: "card-grid" }, recent.map((t) => makeCard(t, ctx)))
      : h(
          "div",
          { class: "empty-card" },
          emptyState("No tools opened yet. Pick any utility from the sidebar or Overview to get started."),
          h("a", { href: "#/overview", class: "btn btn--primary" }, "Go to Overview"),
        ),
  );
}

export function renderCategory(container, ctx, categoryId) {
  const category = CATEGORY_BY_ID[categoryId];
  if (!category) return renderNotFound(container);
  const tools = toolsInCategory(categoryId);
  container.append(
    h(
      "header",
      { class: "page-header" },
      h("span", { class: "pill pill--accent" }, `${tools.length} tool${tools.length === 1 ? "" : "s"}`),
      h("h1", { class: "page-title" }, category.title),
      h("p", { class: "page-desc" }, category.description),
    ),
    h("div", { class: "card-grid" }, tools.map((t) => makeCard(t, ctx))),
  );
}

export function renderTool(container, ctx, toolId) {
  const tool = TOOL_BY_ID[toolId];
  if (!tool) return renderNotFound(container);

  ctx.storage.pushRecent(tool.id);
  const category = CATEGORY_BY_ID[tool.category];
  const isFav = ctx.storage.get("favorites").includes(tool.id);

  const favBtn = h(
    "button",
    {
      type: "button",
      class: `btn btn--ghost fav-toggle${isFav ? " is-active" : ""}`,
      "aria-pressed": String(isFav),
      onclick: () => {
        const nowFav = ctx.toggleFavorite(tool.id, { rerender: false });
        favBtn.classList.toggle("is-active", nowFav);
        favBtn.setAttribute("aria-pressed", String(nowFav));
        favBtn.querySelector("span").textContent = nowFav ? "Favorited" : "Favorite";
      },
    },
    icon("star"),
    h("span", {}, isFav ? "Favorited" : "Favorite"),
  );

  const breadcrumb = h(
    "nav",
    { class: "breadcrumb", "aria-label": "Breadcrumb" },
    h("a", { href: "#/overview" }, "Overview"),
    h("span", { "aria-hidden": "true" }, "/"),
    category ? h("a", { href: `#/category/${category.id}` }, category.shortTitle) : null,
    category ? h("span", { "aria-hidden": "true" }, "/") : null,
    h("span", { "aria-current": "page" }, tool.title),
  );

  const body = h("div", { class: "tool-body" });

  container.append(
    breadcrumb,
    h(
      "header",
      { class: "page-header page-header--split" },
      h(
        "div",
        { class: "tool-heading" },
        h("span", { class: "tool-heading__icon", "aria-hidden": "true" }, icon(tool.icon)),
        h("div", {}, h("h1", { class: "page-title" }, tool.title), h("p", { class: "page-desc" }, tool.description)),
      ),
      favBtn,
    ),
    body,
  );

  return tool.mount(body, ctx);
}

export function renderSettings(container, ctx) {
  const themeSelect = selectField({
    label: "Theme preference",
    options: [
      ["system", "Follow system setting"],
      ["dark", "Dark mode"],
      ["light", "Light mode"],
    ],
    value: ctx.theme.preference(),
    onChange: (event) => {
      ctx.theme.set(event.target.value);
      ctx.notify(`Theme set to ${event.target.value}.`, "success");
    },
    hint: "Stored locally as dtk:theme.",
  });

  const indentSelect = selectField({
    label: "Default JSON indentation",
    options: [
      [2, "2 spaces"],
      [4, "4 spaces"],
    ],
    value: ctx.storage.get("jsonIndent"),
    onChange: (event) => {
      ctx.storage.set("jsonIndent", Number(event.target.value));
      ctx.notify("Default JSON indentation updated.", "success");
    },
    hint: "Used when opening the JSON Formatter.",
  });

  const sidebarSelect = selectField({
    label: "Desktop sidebar layout",
    options: [
      ["expanded", "Expanded (labels visible)"],
      ["collapsed", "Collapsed (icon rail)"],
    ],
    value: ctx.storage.get("sidebarCollapsed") ? "collapsed" : "expanded",
    onChange: (event) => {
      const collapsed = event.target.value === "collapsed";
      ctx.storage.set("sidebarCollapsed", collapsed);
      ctx.sidebar.applyCollapsed(collapsed);
      ctx.notify("Sidebar layout updated.", "success");
    },
  });

  container.append(
    h(
      "header",
      { class: "page-header" },
      h("h1", { class: "page-title" }, "Settings"),
      h("p", { class: "page-desc" }, "Customize non-sensitive interface preferences stored only in your browser."),
    ),
    h(
      "div",
      { class: "stack" },
      panel({ title: "Appearance & Defaults", children: [themeSelect.root, indentSelect.root, sidebarSelect.root] }),
      panel({
        title: "Local Data Management",
        children: [
          h("p", { class: "prose" }, "DevToolkit uses Local Storage with a strict allow-list: theme, favorite tool IDs, recently used tool IDs, sidebar state, and JSON indentation. Tool inputs, JSON, hashes, and text are never stored."),
          toolbar(
            actionButton({
              label: "Clear favorites",
              iconName: "star",
              onClick: () => {
                ctx.storage.reset("favorites");
                ctx.sidebar.updateCounts();
                ctx.notify("Favorites cleared.", "info");
              },
            }),
            actionButton({
              label: "Clear recently used",
              iconName: "clock",
              onClick: () => {
                ctx.storage.reset("recent");
                ctx.notify("Recently used cleared.", "info");
              },
            }),
            actionButton({
              label: "Reset all preferences",
              iconName: "trash",
              variant: "danger",
              onClick: () => {
                ctx.storage.resetAll();
                ctx.theme.set("system");
                ctx.sidebar.applyCollapsed(false);
                ctx.sidebar.updateCounts();
                ctx.notify("All preferences reset to defaults.", "success");
                ctx.rerender();
              },
            }),
          ),
        ],
      }),
    ),
  );
}

export function renderAbout(container) {
  const linkRow = (label, text, href) =>
    h(
      "div",
      { class: "kv-row" },
      h("span", { class: "kv-row__label" }, label),
      h("a", { href, target: "_blank", rel: "noopener noreferrer", class: "text-link" }, text),
    );

  container.append(
    h(
      "header",
      { class: "page-header" },
      h("span", { class: "pill pill--accent" }, "Version 1.0.0 · MIT License"),
      h("h1", { class: "page-title" }, "About DevToolkit"),
      h("p", { class: "page-desc" }, "An open-source collection of everyday developer utilities built by Afdhal — DHA Production."),
    ),
    h(
      "div",
      { class: "stack" },
      panel({
        title: "Project Identity",
        children: [
          h(
            "div",
            { class: "kv-list" },
            linkRow("Repository", "github.com/dha-production/dev-toolkit", REPO_URL),
            linkRow("Organization", "DHA Production (GitHub)", ORG_URL),
            linkRow("Developer", "Afdhal (@dhall-afdhal)", PERSONAL_URL),
            linkRow("Website", "dhaproduction.com", WEBSITE_URL),
            h("div", { class: "kv-row" }, h("span", { class: "kv-row__label" }, "Live Demo (planned)"), h("span", { class: "field__hint" }, `${PLANNED_DEMO_URL} — not deployed yet`)),
          ),
        ],
      }),
      panel({
        title: "Security & Architecture",
        children: [
          h("p", { class: "prose" }, "Built with semantic HTML5, modern CSS3, and modular vanilla JavaScript (ES6+). Uses hash-based routing so it deploys cleanly on GitHub Pages with no backend or database."),
          h("p", { class: "prose" }, "Strict Content Security Policy disables remote connections and inline scripts. Regular expressions run in an isolated Web Worker with a 1.5-second timeout, and Markdown rendering disables raw HTML and blocks external images by default."),
          noteBox("This project has not undergone a formal third-party security audit or certification.", "info"),
        ],
      }),
      panel({
        title: "Third-Party Libraries (Vendored Locally)",
        children: [
          h(
            "ul",
            { class: "plain-list" },
            h("li", {}, h("strong", {}, "Marked v18.4.2"), " — Markdown parser (MIT License)."),
            h("li", {}, h("strong", {}, "DOMPurify v3.5.2"), " — HTML sanitizer (MPL-2.0 OR Apache-2.0)."),
            h("li", {}, h("strong", {}, "Icons"), " — Local stroke-based SVG paths inspired by Lucide (ISC License)."),
          ),
          h("p", { class: "field__hint" }, "See THIRD_PARTY_NOTICES.md in the repository for full license texts."),
        ],
      }),
    ),
  );
}

export function renderNotFound(container) {
  container.append(
    h(
      "div",
      { class: "empty-card" },
      emptyState("The page or tool you requested does not exist."),
      h("a", { href: "#/overview", class: "btn btn--primary" }, "Return to Overview"),
    ),
  );
}
