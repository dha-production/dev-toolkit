import test from "node:test";
import assert from "node:assert/strict";
import { SAMPLE_JSON, formatJson, minifyJson, validateJson } from "../assets/js/tools/json-formatter.js";
import { encodeBase64, decodeBase64 } from "../assets/js/tools/base64-converter.js";
import { encodeUrl, decodeUrl } from "../assets/js/tools/url-converter.js";
import { encodeHtmlEntities, decodeHtmlEntities } from "../assets/js/tools/html-entities.js";
import { renderMarkdown } from "../assets/js/tools/markdown-preview.js";

test("json-formatter: format (2 & 4), minify, validate, empty, invalid, unicode, large", () => {
  const f2 = formatJson(SAMPLE_JSON, 2);
  assert.equal(f2.ok, true);
  assert.match(f2.value, /\n  "name": "DevToolkit"/);

  const f4 = formatJson(SAMPLE_JSON, 4);
  assert.equal(f4.ok, true);
  assert.match(f4.value, /\n    "name": "DevToolkit"/);

  const min = minifyJson(f2.value);
  assert.equal(min.ok, true);
  assert.equal(min.value, SAMPLE_JSON);

  assert.equal(validateJson("[]").ok, true);
  assert.match(validateJson("[]").value, /array/i);
  assert.equal(formatJson("   ").ok, false);
  assert.equal(formatJson(SAMPLE_JSON, 3).ok, false);

  const bad = formatJson('{\n  "a": 1,\n}');
  assert.equal(bad.ok, false);
  assert.match(bad.error, /invalid json/i);

  const uni = formatJson('{"msg":"Halo 世界 🚀 café"}');
  assert.equal(uni.ok, true);
  assert.match(uni.value, /🚀/);

  const bigArray = JSON.stringify(Array.from({ length: 5000 }, (_, i) => ({ id: i, text: "item" })));
  assert.equal(minifyJson(bigArray).ok, true);
});

test("base64-converter: ASCII, Unicode/emoji, empty, URL-safe, invalid, large", () => {
  assert.equal(encodeBase64("").value, "");
  assert.equal(decodeBase64("").value, "");

  const samples = ["Hello, World!", "Halo Dunia 🚀 café 日本語", "line1\nline2\t✓"];
  for (const s of samples) {
    const enc = encodeBase64(s);
    assert.equal(enc.ok, true);
    const dec = decodeBase64(enc.value);
    assert.equal(dec.ok, true);
    assert.equal(dec.value, s);
  }

  // URL-safe Base64 without padding for "fb??" -> "ZmI_Pw"
  assert.equal(decodeBase64("ZmI_Pw").value, "fb??");

  // Invalid inputs
  assert.equal(decodeBase64("not@base64!").ok, false);
  assert.equal(decodeBase64("abcde").ok, false);
  // Valid base64 for invalid UTF-8 bytes 0xFF 0xFE
  assert.equal(decodeBase64("//4=").ok, false);

  // Large string round-trip (100 KB)
  const large = "DevToolkit-🚀-".repeat(7000);
  const decLarge = decodeBase64(encodeBase64(large).value);
  assert.equal(decLarge.ok, true);
  assert.equal(decLarge.value, large);
});

test("url-converter: round-trip, unicode, plus-as-space, malformed", () => {
  const sample = "name=Afdhal & org=DHA Production?tag=🚀 café";
  const enc = encodeUrl(sample);
  assert.equal(enc.ok, true);
  assert.equal(enc.value.includes(" "), false);
  assert.equal(decodeUrl(enc.value).value, sample);
  assert.equal(decodeUrl("hello+world", true).value, "hello world");
  assert.equal(decodeUrl("hello+world", false).value, "hello+world");
  assert.equal(decodeUrl("%E0%A4%A").ok, false);
  assert.match(decodeUrl("%E0%A4%A").error, /malformed/i);
});

test("html-entities: encode/decode, XSS neutralization, named & unicode astral entities", () => {
  const xss = '<script>alert("xss" & \'1\')</script>';
  const enc = encodeHtmlEntities(xss);
  assert.equal(enc.ok, true);
  assert.equal(enc.value, "&lt;script&gt;alert(&quot;xss&quot; &amp; &#39;1&#39;)&lt;/script&gt;");
  assert.equal(decodeHtmlEntities(enc.value).value, xss);

  const uni = encodeHtmlEntities("© 2026 — 🚀", { mode: "nonAscii" });
  assert.match(uni.value, /&#x1F680;/);
  assert.equal(decodeHtmlEntities(uni.value).value, "© 2026 — 🚀");

  assert.equal(decodeHtmlEntities("&copy; &euro; &mdash; &unknown;").value, "© € — &unknown;");
  // Lone surrogate / out-of-range code points remain literal safely
  assert.equal(decodeHtmlEntities("&#xD800;&#x110000;&#0;").value, "&#xD800;&#x110000;&#0;");
  assert.equal(encodeHtmlEntities("a < b", { mode: "bad" }).ok, false);
});

test("markdown-preview: formatting elements, XSS sanitization, external image blocking", () => {
  const md = [
    "# Heading",
    "",
    "Some **bold**, *italic*, and `code`.",
    "",
    "> Quote",
    "",
    "- Item A",
    "- Item B",
    "",
    "1. First",
    "2. Second",
    "",
    "| Col1 | Col2 |",
    "| --- | --- |",
    "| A | B |",
    "",
    "```js",
    "const x = 1;",
    "```",
  ].join("\n");

  const res = renderMarkdown(md);
  assert.equal(res.ok, true);
  assert.match(res.value, /<h1>Heading<\/h1>/);
  assert.match(res.value, /<strong>bold<\/strong>/);
  assert.match(res.value, /<em>italic<\/em>/);
  assert.match(res.value, /<blockquote>/);
  assert.match(res.value, /<table>/);
  assert.match(res.value, /<ul>/);
  assert.match(res.value, /<ol>/);
  assert.match(res.value, /<pre><code class="language-js">/);

  // Raw HTML disabled / escaped
  const evil = renderMarkdown('<script>alert(1)</script>\n\n<img src=x onerror="alert(2)">\n\n<iframe src="https://evil.test"></iframe>');
  assert.equal(evil.ok, true);
  assert.doesNotMatch(evil.value, /<script\b/i);
  assert.doesNotMatch(evil.value, /<img\b/i);
  assert.doesNotMatch(evil.value, /<iframe\b/i);
  assert.match(evil.value, /&lt;script&gt;/);

  // Dangerous link protocols stripped
  const badLink = renderMarkdown("[click me](javascript:alert(1))");
  assert.doesNotMatch(badLink.value, /href="javascript:/i);
  assert.match(badLink.value, /click me/);

  // External images blocked automatically
  const extImg = renderMarkdown("![Tracker](https://example.com/pixel.png) ![](//evil.test/a.png)");
  assert.doesNotMatch(extImg.value, /<img\b/i);
  assert.match(extImg.value, /External image blocked/);

  // Local relative image stays allowed
  const localImg = renderMarkdown("![Logo](assets/images/logo.svg)");
  assert.match(localImg.value, /<img src="assets\/images\/logo\.svg"/);
});
