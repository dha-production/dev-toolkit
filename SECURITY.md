# Security Policy

## Supported Versions

| Version | Supported |
| --- | --- |
| 1.0.x | Yes |

## Security Architecture

DevToolkit is designed to process developer data locally in the browser:

- **Strict Content Security Policy (CSP):** `default-src 'none'; script-src 'self'; worker-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'`.
- **No external runtime requests:** All scripts, styles, icons, and Markdown libraries are vendored locally.
- **No sensitive storage:** `assets/js/core/storage.js` enforces an allow-list containing only non-sensitive preference keys (`theme`, `favorites`, `recent`, `sidebarCollapsed`, `jsonIndent`). User inputs, JSON payloads, hashes, and text are never written to Local Storage or logged.
- **Safe DOM rendering:** UI components construct elements with `document.createElement` and `textContent`. No `eval()`, `new Function()`, or untrusted `innerHTML` assignments are used.
- **Markdown XSS & privacy protection:** Raw HTML is disabled by default in the Marked renderer and output is sanitized with locally vendored DOMPurify v3.5.2. Dangerous link schemes (`javascript:`, `vbscript:`, `data:`) are stripped, and external images are blocked automatically.
- **Regex ReDoS protection:** Regular expression evaluation runs inside a dedicated Web Worker (`assets/js/workers/regex.worker.js`) with a 1.5-second timeout and match cap (5,000 matches) so catastrophic backtracking cannot freeze the main UI thread.
- **Input size limits:** Text inputs, Markdown content, regex patterns, regex test strings, and BigInt numbers are capped in `assets/js/core/validation.js`.
- **Cryptographic APIs:** Hashing (SHA-256, SHA-384, SHA-512) and UUID v4 generation use the browser's Web Crypto API (`crypto.subtle`, `crypto.randomUUID`, `crypto.getRandomValues`).

## Audit Status

> **Notice:** DevToolkit has **not** undergone a formal third-party security audit or certification. Review the source code before using it in sensitive environments.

## Reporting a Vulnerability

Please **do not open a public issue** for security vulnerabilities.

1. Use GitHub's private vulnerability reporting on the repository:
   <https://github.com/dha-production/dev-toolkit/security/advisories/new>
2. If private reporting is unavailable, contact the maintainer through <https://dhaproduction.com> to request a private channel before sharing exploit details.

Please include:
- A clear description of the vulnerability and potential impact.
- Minimal reproduction steps.
- Affected browser/OS/Node.js version.

We aim to acknowledge reports within 7 days. As a volunteer-maintained open-source project, no fixed SLA or bug bounty is guaranteed.
