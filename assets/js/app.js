/**
 * app.js
 * Application entry point: initializes state, theme, sidebar, search and hash router.
 */
import { createStorage } from "./core/storage.js";
import { createThemeManager } from "./core/theme.js";
import { createNotifier } from "./core/notifications.js";
import { copyText } from "./core/clipboard.js";
import { downloadText } from "./core/download.js";
import { createSidebar } from "./components/sidebar.js";
import { createGlobalSearch } from "./components/search.js";
import { createRouter } from "./router.js";
import { renderAbout, renderCategory, renderFavorites, renderNotFound, renderOverview, renderRecent, renderSettings, renderTool } from "./views/pages.js";

function bootstrap() {
  const storage = createStorage();
  const mainEl = document.getElementById("main-content");
  const notify = createNotifier(document.getElementById("toast-root"));
  const themeBtn = document.getElementById("btn-theme");

  const theme = createThemeManager({
    storage,
    root: document.documentElement,
    metaThemeColor: document.querySelector('meta[name="theme-color"]'),
  });

  const syncThemeButton = (activeTheme) => {
    if (!themeBtn) return;
    const isDark = activeTheme === "dark";
    themeBtn.setAttribute("aria-pressed", String(isDark));
    themeBtn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
    themeBtn.setAttribute("title", isDark ? "Switch to light mode (Alt+T)" : "Switch to dark mode (Alt+T)");
  };
  theme.onChange((activeTheme) => syncThemeButton(activeTheme));
  theme.init();

  themeBtn?.addEventListener("click", () => {
    const next = theme.toggle();
    notify(`Switched to ${next} mode.`, "info");
  });

  const sidebar = createSidebar({
    sidebarEl: document.getElementById("sidebar"),
    backdropEl: document.getElementById("sidebar-backdrop"),
    shellEl: document.getElementById("app-shell"),
    mobileToggleBtn: document.getElementById("btn-mobile-menu"),
    collapseBtn: document.getElementById("btn-collapse-sidebar"),
    storage,
  });

  let router = null;
  let currentRoute = { view: "overview" };

  const ctx = {
    storage,
    theme,
    sidebar,
    notify,
    async copy(text) {
      if (!text) {
        notify("Nothing to copy yet.", "info");
        return false;
      }
      const ok = await copyText(text);
      notify(ok ? "Copied to clipboard." : "Copy failed. Please copy manually.", ok ? "success" : "error");
      return ok;
    },
    download(filename, text, mime) {
      downloadText(filename, text, mime);
      notify(`Downloaded ${filename}.`, "success");
    },
    toggleFavorite(id, { rerender = true } = {}) {
      const added = storage.toggleFavorite(id);
      sidebar.updateCounts();
      notify(added ? "Added to favorites." : "Removed from favorites.", "info");
      if (rerender) ctx.rerender();
      return added;
    },
    rerender() {
      renderRoute(currentRoute);
    },
  };

  function renderRoute(route) {
    currentRoute = route;
    sidebar.setActive(route);
    sidebar.updateCounts();
    mainEl.replaceChildren();

    const view = document.createElement("div");
    view.className = "view-enter";
    mainEl.append(view);

    let cleanup = null;
    switch (route.view) {
      case "overview":
        renderOverview(view, ctx);
        document.title = "DevToolkit — All-in-One Developer Tools";
        break;
      case "favorites":
        renderFavorites(view, ctx);
        document.title = "Favorites — DevToolkit";
        break;
      case "recent":
        renderRecent(view, ctx);
        document.title = "Recently Used — DevToolkit";
        break;
      case "category":
        renderCategory(view, ctx, route.id);
        document.title = "Category — DevToolkit";
        break;
      case "tool":
        cleanup = renderTool(view, ctx, route.id);
        document.title = "DevToolkit";
        break;
      case "settings":
        renderSettings(view, ctx);
        document.title = "Settings — DevToolkit";
        break;
      case "about":
        renderAbout(view, ctx);
        document.title = "About — DevToolkit";
        break;
      default:
        renderNotFound(view);
        document.title = "Not Found — DevToolkit";
    }

    // Set tool title if matched
    if (route.view === "tool") {
      const h1 = view.querySelector("h1");
      if (h1) document.title = `${h1.textContent} — DevToolkit`;
    }

    mainEl.scrollTop = 0;
    window.scrollTo({ top: 0, behavior: "auto" });
    return cleanup;
  }

  router = createRouter(renderRoute);

  createGlobalSearch({
    inputEl: document.getElementById("global-search"),
    resultsEl: document.getElementById("search-results"),
    navigate: (hash) => router.navigate(hash),
    onToggleTheme: () => {
      const next = theme.toggle();
      notify(`Switched to ${next} mode.`, "info");
    },
    onToggleSidebar: () => sidebar.toggleCollapsed(),
    onEscape: () => {
      if (sidebar.isMobileOpen()) sidebar.closeMobile();
    },
  });

  router.start();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrap);
} else {
  bootstrap();
}
