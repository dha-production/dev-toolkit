/**
 * storage.js
 * A tiny, strict wrapper around Local Storage.
 *
 * Only a fixed allow-list of NON-SENSITIVE keys can be written, and every value is
 * validated. User input (JSON, text, hashes, tokens...) can never be stored here.
 */

const PREFIX = "dtk:";
const TOOL_ID = /^[a-z0-9-]{1,40}$/;
const isIdList = (value) => Array.isArray(value) && value.length <= 50 && value.every((id) => typeof id === "string" && TOOL_ID.test(id));

/** key -> { default, validate } */
export const SCHEMA = Object.freeze({
  theme: { default: "system", validate: (v) => ["system", "light", "dark"].includes(v) },
  favorites: { default: [], validate: isIdList },
  recent: { default: [], validate: isIdList },
  sidebarCollapsed: { default: false, validate: (v) => typeof v === "boolean" },
  jsonIndent: { default: 2, validate: (v) => v === 2 || v === 4 },
});

export const MAX_RECENT = 8;

function memoryBackend() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => void data.set(key, String(value)),
    removeItem: (key) => void data.delete(key),
  };
}

/**
 * @param {Storage|object} [backend] anything with getItem/setItem/removeItem.
 *   Falls back to memory when Local Storage is blocked.
 */
export function createStorage(backend) {
  let store = backend;
  if (!store) {
    try {
      store = globalThis.localStorage;
      store.getItem(PREFIX + "probe");
    } catch {
      store = memoryBackend();
    }
  }

  function get(key) {
    const rule = SCHEMA[key];
    if (!rule) throw new Error(`Unknown storage key: ${key}`);
    try {
      const raw = store.getItem(PREFIX + key);
      if (raw === null) return structuredCloneSafe(rule.default);
      const parsed = JSON.parse(raw);
      return rule.validate(parsed) ? parsed : structuredCloneSafe(rule.default);
    } catch {
      return structuredCloneSafe(rule.default);
    }
  }

  function set(key, value) {
    const rule = SCHEMA[key];
    if (!rule) throw new Error(`Storage key is not allowed: ${key}`);
    if (!rule.validate(value)) throw new TypeError(`Invalid value for "${key}".`);
    try {
      store.setItem(PREFIX + key, JSON.stringify(value));
      return true;
    } catch {
      return false; // Quota or privacy mode: the preference just won't persist.
    }
  }

  function reset(key) {
    try {
      store.removeItem(PREFIX + key);
    } catch {
      /* ignore */
    }
  }

  function resetAll() {
    Object.keys(SCHEMA).forEach(reset);
  }

  /** Toggles an id in the favorites list. Returns true when it is now a favorite. */
  function toggleFavorite(id) {
    const list = get("favorites");
    const index = list.indexOf(id);
    if (index >= 0) list.splice(index, 1);
    else list.unshift(id);
    set("favorites", list);
    return index < 0;
  }

  /** Moves an id to the front of the recent list. */
  function pushRecent(id) {
    const list = get("recent").filter((item) => item !== id);
    list.unshift(id);
    set("recent", list.slice(0, MAX_RECENT));
  }

  return { get, set, reset, resetAll, toggleFavorite, pushRecent };
}

function structuredCloneSafe(value) {
  return Array.isArray(value) ? [...value] : value;
}
