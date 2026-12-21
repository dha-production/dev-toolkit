# User Guide

Welcome to **DevToolkit v1.0.0**. Every tool runs completely locally inside your browser — nothing is uploaded or saved to a server.

## Navigation & Dashboard

- **Overview (`#/overview`)**: Displays toolkit summary metrics, quick-access Favorites, Recently Used tools, category filter pills, and the full catalog of 12 tools.
- **Favorites (`#/favorites`)**: Click the star icon on any tool card (or inside a tool header) to pin it for quick access.
- **Recently Used (`#/recent`)**: Automatically remembers up to 8 tool IDs you opened recently. Use **Clear history** to reset.
- **Sidebar**: On desktop, click the panel button (or press `Alt+B`) to collapse into an icon rail. On mobile, tap the menu button to open the drawer.

## Keyboard Shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl+K` / `Cmd+K` | Focus global search from anywhere |
| `/` | Focus global search (when not typing in a field) |
| `Alt+H` | Jump to Overview |
| `Alt+T` | Toggle dark / light theme |
| `Alt+B` | Collapse / expand desktop sidebar |
| `Esc` | Close search popover or mobile sidebar drawer |

## Tool Reference

### 1. JSON Formatter & Validator
Paste JSON, choose 2 or 4 space indentation, and click **Format**, **Minify**, or **Validate**. Syntax errors include line and column details when available. Copy the result or download it as `data.json`.

### 2. Markdown Live Preview
Write GitHub-Flavored Markdown on the left and inspect the sanitized live preview on the right. Supports headings, bold/italic, strikethrough, blockquotes, lists, tables, and fenced code blocks. Raw HTML is disabled and external images are blocked for privacy. Export with **Export .md**.

### 3. Base64 Encoder & Decoder
Encode text to Base64 or decode standard and URL-safe Base64 back to UTF-8 text (supports Unicode and emoji). Whitespace is ignored when decoding.

### 4. URL Encoder & Decoder
Uses `encodeURIComponent` / `decodeURIComponent` to percent-encode query parameter values. Enable **Treat "+" as a space** when decoding form-encoded strings. Malformed `%` sequences show a descriptive error.

### 5. HTML Entity Encoder & Decoder
Safely encodes or decodes HTML entities in three modes: HTML specials + non-ASCII Unicode, specials only (`& < > " '`), or all non-alphanumeric characters. Input is never executed as HTML or JavaScript.

### 6. Hash Generator
Computes **SHA-256**, **SHA-384**, and **SHA-512** hexadecimal digests live via the Web Crypto API. Remember: hashing is one-way and fast hashes like SHA-256 must not be used directly to store passwords.

### 7. UUID Generator
Generates RFC 4122 version 4 UUIDs using `crypto.randomUUID()` (with a `crypto.getRandomValues()` fallback). Generate 1 to 100 UUIDs at once, copy them, or download as `uuids.txt`.

### 8. Text Utilities
Transforms text to **UPPERCASE**, **lowercase**, **Title Case**, or **Sentence case**, displays live word/character/no-space/line counts, removes extra spaces or duplicate lines, and sorts lines naturally ascending or descending.

### 9. Regular Expression Tester
Enter a pattern and toggle flags (`g`, `i`, `m`, `s`, `u`). Matches highlight in place alongside a detailed Capture Groups table (including named groups). Evaluation runs inside a Web Worker with a 1.5-second timeout.

### 10. Color Converter
Synchronizes **HEX**, **RGB**, **HSL**, an interactive color picker, and a live preview swatch. Copy any format with one click.

### 11. Unix Timestamp Converter
Shows the live current Unix timestamp and converts bidirectionally between Unix timestamps (seconds or milliseconds, auto-detected) and UTC / local date strings.

### 12. Number Base Converter
Real-time conversion between **Binary**, **Octal**, **Decimal**, and **Hexadecimal** using JavaScript `BigInt`, preserving exact precision for negative numbers and arbitrarily large integers (e.g., 128-bit and beyond). Supports optional `0b`, `0o`, and `0x` prefixes and underscores.

## Settings & Privacy

Visit **Settings (`#/settings`)** to select your theme (`System`, `Dark`, `Light`), default JSON indentation, or desktop sidebar layout. You can clear favorites, clear recent history, or reset all preferences at any time.
