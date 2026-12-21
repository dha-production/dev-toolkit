# Testing Report

All tests below were actually executed on **2026-12-21** on Windows using **Node.js v24.18.0** and **Google Chrome 159.0.8154.108 (headless, Chrome DevTools Protocol)**.

## 1. Automated Unit Tests (`npm test`)

Run locally with:

```bash
npm test
```

(`package.json` maps `test` to `node --test`, using the Node.js built-in test runner with zero external test dependencies.)

### Results: **17 / 17 passed** (0 failed, 0 skipped)

| Test Suite | Tests | Key Scenarios Verified |
| --- | :---: | --- |
| `tests/core.test.js` | 5 | Input size limits & blank checks; strict Local Storage allow-list (rejects unknown/sensitive keys); corrupted storage fallback; favorites & recent capping; theme resolution (`system`/`light`/`dark`) & persistence; hash router parsing; safe download filename sanitization |
| `tests/data-encoding.test.js` | 5 | JSON format (2 & 4 spaces), minify, validate, empty/invalid errors with location, Unicode, 5,000-item JSON; Base64 ASCII, Unicode/emoji, empty, URL-safe, invalid/non-UTF-8 errors, 100 KB round-trip; URL round-trip, `+` as space, malformed `%` error; HTML entities encode/decode, XSS escaping, named & astral Unicode entities, lone surrogate guard; Markdown GFM rendering, raw HTML disabled, `javascript:` link stripped, external images blocked |
| `tests/security-conversion-text.test.js` | 7 | NIST SHA-256/384/512 vectors (`""`, `"abc"`) + Unicode + invalid algorithm; UUID v4 format, `crypto.getRandomValues()` fallback, bulk 1–100 & limit rejection; HEX/RGB/HSL accuracy & invalid ranges; text case transforms (`It's` apostrophe preserved), Unicode/CRLF counters, space cleanup, dedup, natural sort; timestamp epoch/auto-detect/date validation; arbitrary-precision `BigInt` (`2^128 − 1`, negative values, prefixes); regex flags, named groups, zero-length match safety, invalid syntax, and **real worker timeout** on `^(a+)+$` |

> GitHub Actions (`.github/workflows/tests.yml`) runs `npm test` automatically on `push` and `pull_request` across Node.js 20 and 22.

## 2. Headless Browser QA & Security Checks

Verified via a local static HTTP server and headless Google Chrome 159 (automation script kept outside the repository):

### Results: **25 / 25 checks passed**

| Area | Check | Result |
| --- | --- | --- |
| Initial render | Dashboard title, 12 tool cards, footer identity | Passed |
| Routing | All 22 routes (`overview`, `favorites`, `recent`, 5 categories, 12 tools, `settings`, `about`) render headings | Passed |
| Theme | Dark/light toggle and persistence across page reload | Passed |
| Storage privacy | Favorites toggle saves tool ID; `localStorage` contains only `dtk:*` preference keys | Passed |
| Search & shortcuts | `Ctrl+K` focuses search, popover matches tools, `Escape` closes popover | Passed |
| Accessibility | Visible focus ring on interactive controls | Passed |
| Sidebar | Desktop collapse/expand toggle | Passed |
| Markdown security | External image blocked with placeholder; `<script>`, `<img onerror>`, `javascript:` neutralized | Passed |
| Regex Web Worker | Evaluates sample pattern off the main thread (`2 matches`) | Passed |
| Responsive layout | Zero horizontal overflow at `1440px`, `1024px`, `768px`, `390px`, `320px`; mobile drawer opens & closes with `Escape` | Passed |
| Network isolation | Zero external network requests | Passed |
| Console & CSP | Zero console errors, warnings, exceptions, or CSP violations | Passed |

## 3. Real Screenshots Captured

All screenshots in `screenshots/` were captured from the live running application in headless Chrome 159:
- `dashboard-desktop-dark.png` (1440×900)
- `dashboard-desktop-light.png` (1440×900)
- `dashboard-mobile-dark.png` (390×844)
- `dashboard-mobile-light.png` (390×844)
- `tool-json-formatter.png` (1440×900)
- `tool-hash-generator.png` (1440×900)
- `tool-color-converter.png` (1440×900)
- `tool-markdown-preview.png` (1440×900)

## 4. Known Limitations & Untested Environments

- **Not yet tested manually:** Mozilla Firefox, Apple Safari, Microsoft Edge, physical smartphones/tablets, and screen readers (NVDA, VoiceOver, JAWS).
- Automated DOM checks do not replace a manual accessibility audit.
- Opening `index.html` directly over `file://` is **not** supported for ES Modules and Web Workers due to browser CORS restrictions; serve the folder through a static HTTP server or GitHub Pages.
- Formal third-party security audit/certification has not been performed.
