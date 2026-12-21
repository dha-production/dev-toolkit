/**
 * theme.js
 * Theme manager: "system" | "light" | "dark". Persists only the preference name.
 * The dependencies are injectable so the logic can be unit tested without a browser.
 */

export function resolveTheme(preference, prefersDark) {
  if (preference === "light" || preference === "dark") return preference;
  return prefersDark ? "dark" : "light";
}

export const THEME_COLORS = Object.freeze({ dark: "#0B101B", light: "#F8FAFC" });

/**
 * @param {object} deps
 * @param {object} deps.storage   from createStorage()
 * @param {Element} deps.root     usually document.documentElement
 * @param {Function} [deps.matchMedia]
 * @param {Element|null} [deps.metaThemeColor]
 */
export function createThemeManager({ storage, root, matchMedia = globalThis.matchMedia?.bind(globalThis), metaThemeColor = null }) {
  const query = matchMedia ? matchMedia("(prefers-color-scheme: dark)") : null;
  const listeners = new Set();

  const prefersDark = () => Boolean(query?.matches);
  const preference = () => storage.get("theme");
  const current = () => resolveTheme(preference(), prefersDark());

  function apply() {
    const theme = current();
    root.setAttribute("data-theme", theme);
    metaThemeColor?.setAttribute("content", THEME_COLORS[theme]);
    listeners.forEach((fn) => fn(theme, preference()));
    return theme;
  }

  function set(value) {
    storage.set("theme", value); // Throws for invalid values (validated by the storage schema).
    return apply();
  }

  /** Switches between light and dark explicitly. */
  function toggle() {
    return set(current() === "dark" ? "light" : "dark");
  }

  function onChange(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function init() {
    // Follow the operating system while the preference is "system".
    query?.addEventListener?.("change", () => {
      if (preference() === "system") apply();
    });
    return apply();
  }

  return { init, set, toggle, current, preference, onChange };
}
