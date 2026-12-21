# Third-Party Notices

DevToolkit vendors a minimal set of well-maintained libraries locally in `assets/vendor/` so the application runs completely offline with zero runtime network requests.

---

## 1. Marked

- **Version:** `18.4.2`
- **File:** `assets/vendor/marked.esm.js`
- **License:** MIT License
- **License file:** [`assets/vendor/marked.LICENSE`](assets/vendor/marked.LICENSE)
- **Project:** <https://github.com/markedjs/marked>
- **Purpose:** GFM Markdown parsing in `assets/js/tools/markdown-preview.js`.

---

## 2. DOMPurify

- **Version:** `3.5.2`
- **File:** `assets/vendor/purify.es.mjs`
- **License:** Dual-licensed under Apache License 2.0 **or** Mozilla Public License 2.0
- **License files:**
  - Apache-2.0: [`assets/vendor/dompurify.LICENSE`](assets/vendor/dompurify.LICENSE)
  - MPL-2.0: [`assets/vendor/dompurify.LICENSE-MPL`](assets/vendor/dompurify.LICENSE-MPL)
- **Project:** <https://github.com/cure53/DOMPurify>
- **Purpose:** HTML sanitization of rendered Markdown output in the browser.

---

## 3. SVG Icons (Lucide-Inspired)

- **File:** `assets/js/core/icons.js`
- **Attribution:** Simple 24×24 stroke-based SVG icon paths inspired by [Lucide](https://lucide.dev/) (ISC License) and stored locally as inline SVG paths so no external CDN or font requests are made.
