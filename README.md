<div align="center">
  <img src="assets/images/logo.svg" alt="DevToolkit Logo" width="84" height="84">
  <h1>DevToolkit</h1>
  <p><strong>All-in-One Developer Tools — Fast, Open Source, and 100% Local-First</strong></p>
  <p>
    <img src="https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white" alt="HTML5">
    <img src="https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white" alt="CSS3">
    <img src="https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?logo=javascript&logoColor=black" alt="JavaScript ES6+">
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-green.svg" alt="MIT License"></a>
    <img src="https://img.shields.io/badge/version-1.0.0-7959EF" alt="Version 1.0.0">
    <a href="#live-demo"><img src="https://img.shields.io/badge/GitHub%20Pages-planned-64748B?logo=github" alt="GitHub Pages (planned)"></a>
  </p>
</div>

---

## Project Overview

**DevToolkit** is a lightweight, open-source suite of **12 everyday developer utilities** built with semantic HTML5, modern CSS3, and modular vanilla JavaScript (ES6+ modules). Everything runs directly inside your browser using native Web APIs — no backend server, no database, no tracking, and no external API calls.

Designed for programmers, computer science students, software engineers, and web developers, DevToolkit combines a clean dashboard inspired by Apple, Linear, Vercel, and GitHub with strict privacy and security defaults.

## Table of Contents

- [Live Demo](#live-demo)
- [Screenshots](#screenshots)
- [Features](#features)
- [Available Developer Tools](#available-developer-tools)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Installation](#installation)
- [Usage Guide](#usage-guide)
- [Security and Privacy](#security-and-privacy)
- [Browser Compatibility](#browser-compatibility)
- [Testing](#testing)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [Issues and Support](#issues-and-support)
- [License](#license)
- [Author](#author)
- [Acknowledgements](#acknowledgements)

## Live Demo

> **Deployment status:** Planned — **not deployed yet.** The URL below will become active once the repository is pushed and GitHub Pages is enabled.

Planned URL: <https://dha-production.github.io/dev-toolkit/>

## Screenshots

All screenshots were captured directly from the running application in headless Google Chrome 159.

### Dashboard (Desktop)

| Dark Mode | Light Mode |
| :---: | :---: |
| ![DevToolkit desktop dashboard in dark mode](screenshots/dashboard-desktop-dark.png) | ![DevToolkit desktop dashboard in light mode](screenshots/dashboard-desktop-light.png) |

### Dashboard (Mobile)

| Dark Mode | Light Mode |
| :---: | :---: |
| <img src="screenshots/dashboard-mobile-dark.png" alt="DevToolkit mobile dashboard in dark mode" width="260"> | <img src="screenshots/dashboard-mobile-light.png" alt="DevToolkit mobile dashboard in light mode" width="260"> |

### Tool Previews

| JSON Formatter & Validator | Hash Generator |
| :---: | :---: |
| ![JSON Formatter & Validator](screenshots/tool-json-formatter.png) | ![Hash Generator](screenshots/tool-hash-generator.png) |

| Color Converter | Markdown Live Preview |
| :---: | :---: |
| ![Color Converter](screenshots/tool-color-converter.png) | ![Markdown Live Preview](screenshots/tool-markdown-preview.png) |

## Features

- **12 Developer Tools** organized into 5 clear categories.
- **Modern Dashboard** with search, category filters, quick-access Favorites, Recently Used history, and keyboard shortcuts guide.
- **Global Search (`Ctrl+K` / `/`)** with accessible keyboard navigation.
- **Collapsible Sidebar** on desktop and off-canvas navigation drawer on mobile.
- **Dark & Light Modes** following system preference with Local Storage persistence (`Alt+T`).
- **Hash-Based Routing** ready for static hosting and GitHub Pages.
- **Strict Local-First Privacy** — inputs are never stored, logged, or transmitted.
- **Strong Security Defaults** — strict CSP, isolated Web Worker regex timeout, disabled raw HTML in Markdown, DOMPurify sanitization, and blocked external Markdown images.
- **Accessible & Motion-Aware** — semantic HTML, skip link, ARIA attributes, visible focus rings, and `prefers-reduced-motion` support.

## Available Developer Tools

| # | Tool | Category | Highlights |
| :---: | --- | --- | --- |
| 1 | **JSON Formatter & Validator** | Data and Formatting | 2/4-space format, minify, validate with error location, sample, download `.json` |
| 2 | **Markdown Live Preview** | Data and Formatting | GFM editor, tables, code blocks, sanitized preview, external images blocked, export `.md` |
| 3 | **Base64 Encoder & Decoder** | Encoding and Decoding | Full UTF-8/Unicode support, URL-safe decoding, input validation |
| 4 | **URL Encoder & Decoder** | Encoding and Decoding | `encodeURIComponent`, optional `+` as space, malformed sequence handling |
| 5 | **HTML Entity Encoder & Decoder** | Encoding and Decoding | Minimal, Unicode non-ASCII, and full modes; plain-text safe |
| 6 | **Hash Generator** | Security and Hashing | SHA-256, SHA-384, SHA-512 via Web Crypto API + password hashing notice |
| 7 | **UUID Generator** | Security and Hashing | UUID v4 via `crypto.randomUUID()` / `getRandomValues()` fallback, 1–100 bulk, `.txt` download |
| 8 | **Text Utilities** | Text Utilities | Case transforms, live counters, space cleanup, deduplicate, natural line sort |
| 9 | **Regular Expression Tester** | Text Utilities | Flags `g/i/m/s/u`, highlighting, capture groups, Web Worker with 1.5s timeout |
| 10 | **Color Converter** | Conversion Tools | HEX, RGB, HSL, interactive color picker, live preview |
| 11 | **Unix Timestamp Converter** | Conversion Tools | Live current timestamp, seconds/ms auto-detect, UTC & local timezone |
| 12 | **Number Base Converter** | Conversion Tools | Binary, octal, decimal, hex using `BigInt` for arbitrary precision |

## Technology Stack

- **HTML5** (semantic markup & strict CSP)
- **CSS3** (custom properties, Grid, Flexbox, `backdrop-filter`)
- **Vanilla JavaScript (ES6+ Modules)**
- **Web Crypto API** (`crypto.subtle`, `crypto.randomUUID`, `crypto.getRandomValues`)
- **Web Workers** (isolated regex evaluation with timeout)
- **Clipboard API** (with legacy `execCommand` fallback)
- **Local Storage** (strict allow-list for non-sensitive UI preferences)
- **Vendored Libraries (offline):** Marked `v18.4.2` (MIT) and DOMPurify `v3.5.2` (Apache-2.0 OR MPL-2.0) — see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)
- **Testing:** Node.js built-in test runner (`node --test`)

## Architecture

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the module dependency diagram, hash routing design, Web Worker strategy, Markdown sanitization pipeline, and intentional helper additions.

## Project Structure

```text
dev-toolkit/
├── index.html
├── assets/
│   ├── css/
│   │   ├── main.css
│   │   ├── variables.css
│   │   ├── components.css
│   │   ├── layout.css
│   │   ├── responsive.css
│   │   └── themes.css
│   ├── js/
│   │   ├── app.js
│   │   ├── router.js
│   │   ├── theme-boot.js
│   │   ├── core/
│   │   ├── components/
│   │   ├── views/
│   │   ├── tools/
│   │   └── workers/
│   ├── vendor/          # Marked v18.4.2 & DOMPurify v3.5.2 + licenses
│   ├── icons/           # Favicon
│   └── images/          # logo.svg
├── tests/
├── screenshots/
├── docs/
│   ├── ARCHITECTURE.md
│   ├── USER_GUIDE.md
│   └── TESTING.md
├── .github/
│   ├── workflows/tests.yml
│   ├── ISSUE_TEMPLATE/
│   └── PULL_REQUEST_TEMPLATE.md
├── package.json
├── .gitignore
├── .nojekyll
├── README.md
├── LICENSE
├── SECURITY.md
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
├── CHANGELOG.md
└── THIRD_PARTY_NOTICES.md
```

## Getting Started

### Prerequisites

- A modern browser (ES Modules and Web Workers support).
- A local static web server (ES Modules and Web Workers require HTTP/HTTPS, not `file://`).
- Optional: [Node.js](https://nodejs.org/) 18+ to run unit tests.

## Installation

```bash
git clone https://github.com/dha-production/dev-toolkit.git
cd dev-toolkit
```

Serve the folder locally using any static server:

```bash
# Python 3
python -m http.server 8080

# or Node.js (npx)
npx serve .
```

Then open `http://localhost:8080` in your browser.

## Usage Guide

Read the complete walkthrough of every tool, keyboard shortcut, and setting in [docs/USER_GUIDE.md](docs/USER_GUIDE.md).

## Security and Privacy

- **100% local processing:** zero external API calls, tracking, or analytics.
- **Strict Local Storage allow-list:** only `theme`, `favorites`, `recent`, `sidebarCollapsed`, and `jsonIndent` are persisted. User inputs, JSON, hashes, and tokens are never stored.
- **Strict Content Security Policy:** `default-src 'none'`, scripts/workers/styles restricted to `'self'`, `connect-src 'none'`.
- **Safe Markdown & Regex:** raw HTML disabled + DOMPurify sanitization + external images blocked; regex evaluated inside a timed Web Worker (1.5s limit).
- **No audit claims:** this project has not undergone a formal third-party security audit.

To report a vulnerability privately, see [SECURITY.md](SECURITY.md).

## Browser Compatibility

| Browser | Status |
| --- | --- |
| Google Chrome 159 (desktop, headless on Windows) | Verified (25/25 automated checks passed) |
| Microsoft Edge, Firefox, Safari, mobile browsers | Not yet manually tested — expected to work on modern evergreen releases |

## Testing

Run the unit test suite (requires Node.js 18+):

```bash
npm test
```

Latest verified results (**2026-12-21**, Node.js v24.18.0 & headless Chrome 159):
- **Unit tests:** `17 / 17` passed (`tests/core.test.js`, `tests/data-encoding.test.js`, `tests/security-conversion-text.test.js`).
- **Browser QA:** `25 / 25` checks passed, `0` external requests, `0` console errors/warnings/CSP violations.

See [docs/TESTING.md](docs/TESTING.md) for full details and honest limitations.

## Roadmap

- [ ] JWT Decoder & Inspector (local-only)
- [ ] Diff Checker (side-by-side text comparison)
- [ ] Cron Expression Explainer
- [ ] YAML ↔ JSON Converter
- [ ] Optional offline PWA support (Service Worker)
- [ ] Cross-browser manual QA (Firefox, Safari, Edge, mobile devices)

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) and our [Code of Conduct](CODE_OF_CONDUCT.md) before opening a pull request.

## Issues and Support

- Bug reports & feature requests: [GitHub Issues](https://github.com/dha-production/dev-toolkit/issues)
- Security vulnerabilities: see [SECURITY.md](SECURITY.md)

## License

Released under the [MIT License](LICENSE). Copyright &copy; 2026 Afdhal &amp; DHA Production.

## Author

**Afdhal** — **DHA Production**

- GitHub Personal: <https://github.com/dhall-afdhal>
- GitHub Organization: <https://github.com/dha-production>
- Repository: <https://github.com/dha-production/dev-toolkit>
- Website: <https://dhaproduction.com>

## Acknowledgements

- [Marked](https://github.com/markedjs/marked) for GFM Markdown parsing.
- [DOMPurify](https://github.com/cure53/DOMPurify) for HTML sanitization.
- [Lucide](https://lucide.dev/) for icon inspiration.
- [MDN Web Docs](https://developer.mozilla.org/) for Web Crypto, Web Worker, and accessibility standards.
