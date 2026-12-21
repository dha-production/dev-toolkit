# Contributing to DevToolkit

Thank you for your interest in contributing to **DevToolkit**! Contributions of all kinds are welcome — bug reports, feature ideas, tests, documentation improvements, accessibility refinements, and new developer utilities.

## Project Principles

- **Zero heavy frameworks or runtime dependencies.** Plain semantic HTML5, modern CSS3, and modular vanilla JavaScript (ES6+ modules).
- **Local-first and private.** Never make external API requests, never add analytics/tracking, and never store user inputs in Local Storage or logs.
- **Security by design.** No `eval()`, no `new Function()`, no untrusted `innerHTML`, and strict Content Security Policy compliance.
- **Readable and maintainable.** Keep modules small and single-purpose so new contributors can follow the codebase easily.

## Getting Started

1. Fork the repository: <https://github.com/dha-production/dev-toolkit>.
2. Clone your fork and create a branch:
   ```bash
   git clone https://github.com/<your-username>/dev-toolkit.git
   cd dev-toolkit
   git checkout -b feature/short-description
   ```
3. Serve the project with any static web server (required for ES Modules and Web Workers):
   ```bash
   python -m http.server 8080
   # open http://localhost:8080
   ```
4. Run the unit tests (requires Node.js 18+):
   ```bash
   npm test
   ```

## Adding a New Tool

1. Create `assets/js/tools/<tool-name>.js` exporting:
   - `meta`: `{ id, title, description, category, icon, keywords }`
   - Pure logic functions returning `{ ok: true, value }` or `{ ok: false, error }`
   - `mount(container, ctx)` using helpers from `components/tool-ui.js` and `core/dom.js`
2. Register the module in `assets/js/tools/index.js`.
3. Add unit tests under `tests/`.
4. Update `README.md`, `docs/USER_GUIDE.md`, and `CHANGELOG.md`.

## Pull Request Checklist

- [ ] `npm test` passes locally.
- [ ] Tested in both dark and light modes.
- [ ] Checked responsive layout on desktop and mobile widths.
- [ ] Operable with keyboard only (focus visible, logical tab order).
- [ ] Zero console errors, warnings, or CSP violations.
- [ ] No external requests and no sensitive data stored in Local Storage.
- [ ] Documentation updated where relevant.

## Reporting Security Issues

Please follow [SECURITY.md](SECURITY.md) instead of opening a public issue.

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](LICENSE).
