/**
 * router.js
 * Hash-based router so navigation works cleanly on GitHub Pages with zero backend config.
 */

export function parseRoute(rawHash) {
  const cleaned = String(rawHash ?? "").replace(/^#/, "").replace(/\/+$/, "");
  if (cleaned === "" || cleaned === "/" || cleaned === "/overview") {
    return { view: "overview" };
  }
  if (cleaned === "/favorites") return { view: "favorites" };
  if (cleaned === "/recent") return { view: "recent" };
  if (cleaned === "/settings") return { view: "settings" };
  if (cleaned === "/about") return { view: "about" };

  const categoryMatch = /^\/category\/([a-z0-9-]+)$/.exec(cleaned);
  if (categoryMatch) return { view: "category", id: categoryMatch[1] };

  const toolMatch = /^\/tool\/([a-z0-9-]+)$/.exec(cleaned);
  if (toolMatch) return { view: "tool", id: toolMatch[1] };

  return { view: "not-found", raw: rawHash };
}

export function routeHref(route) {
  switch (route.view) {
    case "overview": return "#/overview";
    case "favorites": return "#/favorites";
    case "recent": return "#/recent";
    case "category": return `#/category/${route.id}`;
    case "tool": return `#/tool/${route.id}`;
    case "settings": return "#/settings";
    case "about": return "#/about";
    default: return "#/overview";
  }
}

/**
 * Starts listening to hashchange and invokes `onRoute(route)`.
 * If `onRoute` returns a cleanup function, it is called before the next render.
 */
export function createRouter(onRoute) {
  let cleanup = null;

  function dispatch() {
    if (typeof cleanup === "function") {
      try {
        cleanup();
      } catch {
        /* ignore view teardown errors */
      }
      cleanup = null;
    }
    const route = parseRoute(window.location.hash);
    const maybeCleanup = onRoute(route);
    cleanup = typeof maybeCleanup === "function" ? maybeCleanup : null;
  }

  function navigate(hash) {
    if (window.location.hash === hash) {
      dispatch();
    } else {
      window.location.hash = hash;
    }
  }

  function start() {
    window.addEventListener("hashchange", dispatch);
    dispatch();
  }

  function stop() {
    window.removeEventListener("hashchange", dispatch);
    if (typeof cleanup === "function") cleanup();
  }

  return { start, stop, navigate, current: () => parseRoute(window.location.hash) };
}
