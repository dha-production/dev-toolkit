import test from "node:test";
import assert from "node:assert/strict";
import { LIMITS, checkText, isBlank, parseIntInRange } from "../assets/js/core/validation.js";
import { createStorage, MAX_RECENT } from "../assets/js/core/storage.js";
import { createThemeManager, resolveTheme } from "../assets/js/core/theme.js";
import { safeFileName } from "../assets/js/core/download.js";
import { parseRoute, routeHref } from "../assets/js/router.js";

function makeMemoryStore() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    dump: () => Object.fromEntries(map.entries()),
  };
}

test("validation: checkText, isBlank, parseIntInRange", () => {
  assert.equal(checkText("hello"), null);
  assert.match(checkText(123), /must be text/i);
  assert.match(checkText("a".repeat(LIMITS.maxInputChars + 1)), /too large/i);
  assert.equal(isBlank("   \n\t "), true);
  assert.equal(isBlank("x"), false);
  assert.equal(parseIntInRange("42", 1, 100), 42);
  assert.equal(parseIntInRange("0", 1, 100), null);
  assert.equal(parseIntInRange("101", 1, 100), null);
  assert.equal(parseIntInRange("3.5", 1, 100), null);
});

test("storage: allow-list rejects unknown/sensitive keys and validates values", () => {
  const backend = makeMemoryStore();
  const storage = createStorage(backend);

  assert.throws(() => storage.set("userInput", "secret"), /not allowed/i);
  assert.throws(() => storage.set("password", "123456"), /not allowed/i);
  assert.throws(() => storage.get("secret"), /unknown storage key/i);
  assert.throws(() => storage.set("theme", "neon"), TypeError);
  assert.throws(() => storage.set("jsonIndent", 3), TypeError);

  assert.equal(storage.set("theme", "dark"), true);
  assert.equal(storage.get("theme"), "dark");

  // Corrupted JSON falls back cleanly to defaults.
  backend.setItem("dtk:jsonIndent", "{bad");
  assert.equal(storage.get("jsonIndent"), 2);

  // Favorites and recent lists
  assert.equal(storage.toggleFavorite("json-formatter"), true);
  assert.deepEqual(storage.get("favorites"), ["json-formatter"]);
  assert.equal(storage.toggleFavorite("json-formatter"), false);
  assert.deepEqual(storage.get("favorites"), []);

  for (let i = 0; i < MAX_RECENT + 3; i++) {
    storage.pushRecent(`tool-${i}`);
  }
  assert.equal(storage.get("recent").length, MAX_RECENT);
  assert.equal(storage.get("recent")[0], `tool-${MAX_RECENT + 2}`);
});

test("theme: resolves system/light/dark and persists preference", () => {
  assert.equal(resolveTheme("system", true), "dark");
  assert.equal(resolveTheme("system", false), "light");
  assert.equal(resolveTheme("light", true), "light");
  assert.equal(resolveTheme("dark", false), "dark");

  const storage = createStorage(makeMemoryStore());
  const attrs = {};
  const root = { setAttribute: (k, v) => (attrs[k] = v) };
  const meta = { setAttribute: (k, v) => (attrs[`meta:${k}`] = v) };
  const mgr = createThemeManager({
    storage,
    root,
    matchMedia: () => ({ matches: true, addEventListener: () => {} }),
    metaThemeColor: meta,
  });

  assert.equal(mgr.init(), "dark");
  assert.equal(attrs["data-theme"], "dark");
  assert.equal(mgr.toggle(), "light");
  assert.equal(storage.get("theme"), "light");
  assert.equal(attrs["data-theme"], "light");
  assert.equal(attrs["meta:content"], "#F8FAFC");
});

test("router: parses known routes and handles unknown hashes", () => {
  assert.deepEqual(parseRoute(""), { view: "overview" });
  assert.deepEqual(parseRoute("#/overview/"), { view: "overview" });
  assert.deepEqual(parseRoute("#/favorites"), { view: "favorites" });
  assert.deepEqual(parseRoute("#/recent"), { view: "recent" });
  assert.deepEqual(parseRoute("#/category/security"), { view: "category", id: "security" });
  assert.deepEqual(parseRoute("#/tool/json-formatter"), { view: "tool", id: "json-formatter" });
  assert.deepEqual(parseRoute("#/settings"), { view: "settings" });
  assert.deepEqual(parseRoute("#/about"), { view: "about" });
  assert.equal(parseRoute("#/does/not/exist").view, "not-found");
  assert.equal(routeHref({ view: "tool", id: "hash-generator" }), "#/tool/hash-generator");
});

test("download: safeFileName neutralizes traversal and unsafe chars", () => {
  assert.equal(safeFileName("../secret/file?.json"), "_secret_file_.json");
  assert.equal(safeFileName("..."), "download.txt");
});
