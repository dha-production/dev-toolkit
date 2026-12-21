# Changelog

All notable changes to **DevToolkit** are documented in this file.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project adheres to [Semantic Versioning](https://semver.org/).

## [1.0.0] - 2026-12-21

### Added
- Dashboard overview with welcome banner, toolkit summary KPIs, search/category filtering, quick-access Favorites, Recently Used tools, privacy summary, and keyboard shortcuts guide.
- Responsive collapsible desktop sidebar and mobile off-canvas navigation drawer.
- Global header search (`Ctrl+K` / `/`) with accessible combobox keyboard navigation.
- Dark and light themes following system preference with Local Storage persistence (`Alt+T`).
- Twelve local-first developer tools across five categories:
  - **Data and Formatting:** JSON Formatter & Validator, Markdown Live Preview (Marked v18.4.2 + DOMPurify v3.5.2, raw HTML disabled, external images blocked).
  - **Encoding and Decoding:** Base64 Encoder & Decoder (UTF-8 & URL-safe), URL Encoder & Decoder, HTML Entity Encoder & Decoder (Unicode safe).
  - **Security and Hashing:** Hash Generator (SHA-256, SHA-384, SHA-512 via Web Crypto API), UUID Generator (v4 with `crypto.randomUUID()` / `crypto.getRandomValues()` fallback, bulk up to 100, `.txt` download).
  - **Text Utilities:** Text Utilities (case transforms, counters, extra space cleanup, deduplication, natural sorting), Regular Expression Tester (isolated Web Worker with 1.5s timeout, flags `g/i/m/s/u`, highlighting, capture groups).
  - **Conversion Tools:** Color Converter (HEX/RGB/HSL with live picker & preview), Unix Timestamp Converter (seconds/milliseconds, UTC/local), Number Base Converter (binary/octal/decimal/hex using `BigInt`).
- Strict Local Storage preference allow-list (`theme`, `favorites`, `recent`, `sidebarCollapsed`, `jsonIndent`).
- Strict Content Security Policy (`default-src 'none'`, `'self'` scripts/workers/styles, `connect-src 'none'`).
- Settings and About pages.
- Node.js built-in unit test suite (`npm test`) and GitHub Actions CI workflow (`.github/workflows/tests.yml`).
- Full documentation suite: `README.md`, `docs/ARCHITECTURE.md`, `docs/USER_GUIDE.md`, `docs/TESTING.md`, `LICENSE`, `SECURITY.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `THIRD_PARTY_NOTICES.md`, and GitHub issue/PR templates.
