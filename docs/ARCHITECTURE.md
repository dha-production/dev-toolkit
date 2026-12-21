# DevToolkit Architecture

## Overview

DevToolkit is a static, modular Single Page Application built with semantic HTML5, modern CSS3, and native ES6+ JavaScript Modules. It requires no bundler, backend server, or runtime npm dependencies, making it directly compatible with GitHub Pages.

```text
index.html
  ├── assets/css/{variables,themes,main,layout,components,responsive}.css
  ├── assets/js/theme-boot.js          (tiny classic script: prevents theme flash)
  └── assets/js/app.js                 (ES module entry point)
        ├── router.js                  (hash-based routing: #/overview, #/tool/<id>, ...)
        ├── core/
        │     ├── storage.js           (strict allow-listed Local Storage wrapper)
        │     ├── theme.js             (system / light / dark theme manager)
        │     ├── clipboard.js         (Clipboard API + legacy textarea fallback)
        │     ├── download.js          (local Blob file download + safe filename)
        │     ├── notifications.js     (accessible toast queue)
        │     ├── validation.js        (shared limits and { ok, value | error } helpers)
        │     ├── dom.js               (safe element builder h(), svg(), debounce())
        │     └── icons.js             (local 24×24 SVG icon registry)
        ├── components/
        │     ├── sidebar.js           (collapsible desktop rail + mobile drawer)
        │     ├── search.js            (global combobox search + keyboard shortcuts)
        │     ├── tool-card.js         (reusable card with favorite star toggle)
        │     └── tool-ui.js           (shared form controls, panels, toolbars, buttons)
        ├── views/
        │     └── pages.js             (Overview, Favorites, Recent, Category, Tool, Settings, About)
        └── tools/
              ├── index.js             (central category & tool registry + searchTools)
              ├── json-formatter.js
              ├── base64-converter.js
              ├── url-converter.js
              ├── hash-generator.js
              ├── color-converter.js
              ├── text-utilities.js
              ├── uuid-generator.js
              ├── timestamp-converter.js
              ├── regex-tester.js      ──► workers/regex.worker.js
              ├── html-entities.js
              ├── markdown-preview.js  ──► assets/vendor/{marked.esm.js, purify.es.mjs}
              └── number-converter.js
```

## Intentional Structural Additions

Compared to the base directory outline, the following helper modules were added to keep code DRY, readable, and strictly decoupled:

- `assets/js/theme-boot.js` — tiny non-module script loaded in `<head>` to apply the saved theme before first paint without triggering a flash of the wrong color scheme.
- `assets/js/core/dom.js` — safe DOM element builder (`createElement` / `textContent`), SVG helper, and `debounce`.
- `assets/js/core/download.js` — local `Blob` file downloads with filename sanitization.
- `assets/js/core/icons.js` — centralized local SVG icon paths (zero external requests).
- `assets/js/components/tool-ui.js` — reusable inputs, panels, toolbars, status lines, copy/download buttons shared by all 12 tools.
- `assets/js/tools/index.js` — single source of truth registering all categories and tool modules.
- `assets/js/views/pages.js` — top-level page renderers separated cleanly from `app.js` bootstrap logic.

## Key Architectural Decisions

### 1. Hash-Based Routing (`router.js`)
GitHub Pages serves static files without server-side URL rewriting. Routes use `#/` fragments (`#/overview`, `#/favorites`, `#/recent`, `#/category/<id>`, `#/tool/<id>`, `#/settings`, `#/about`). Before mounting a new route, the router invokes the previous view's cleanup callback (used by `regex-tester.js`, `timestamp-converter.js`, and `markdown-preview.js` to cancel timers/debouncers).

### 2. Pure Tool Functions + Thin UI Mount
Every tool exports:
- `meta`: metadata object (`id`, `title`, `description`, `category`, `icon`, `keywords`).
- Pure logic functions returning `{ ok: true, value }` or `{ ok: false, error }`.
- `mount(container, ctx)`: mounts UI widgets into the provided container.

This makes all core logic testable directly under Node.js (`node --test`) without needing jsdom or a bundler.

### 3. Privacy-Enforcing Storage (`core/storage.js`)
A fixed `SCHEMA` allow-list defines the only keys permitted in Local Storage:
`theme`, `favorites`, `recent`, `sidebarCollapsed`, and `jsonIndent`.
Any attempt to read or write another key throws an error.

### 4. Dual-Runtime Regex Worker (`workers/regex.worker.js`)
The exact same worker module detects whether it runs in a browser Web Worker or a Node.js `worker_threads` Worker. Callers impose a timeout (1.5s in UI) and terminate the worker on timeout so catastrophic backtracking cannot lock up the browser tab.

### 5. Defense-in-Depth Markdown Pipeline (`tools/markdown-preview.js`)
1. Input size is capped at 500,000 characters.
2. Marked's custom renderer escapes raw HTML tokens, neutralizes unsafe link schemes, and blocks external images (`http:`, `https:`, `//`, `data:`, etc.).
3. DOMPurify v3.5.2 performs a second sanitization pass in the browser with forbidden tags/attributes.
4. Sanitized HTML is parsed via `DOMParser` and inserted using `replaceChildren()`, avoiding direct `innerHTML` assignment on the live document.

### 6. Content Security Policy
`index.html` ships with:
`default-src 'none'; script-src 'self'; worker-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'`
This prevents unauthorized remote scripts, inline script execution, and accidental data exfiltration.
