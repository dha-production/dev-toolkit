import test from "node:test";
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";
import { computeHash } from "../assets/js/tools/hash-generator.js";
import { generateUuidV4, generateUuids, isUuidV4 } from "../assets/js/tools/uuid-generator.js";
import { hexToRgb, rgbToHex, rgbToHsl, hslToRgb, parseRgbString, parseHslString } from "../assets/js/tools/color-converter.js";
import { toUpper, toLower, toTitleCase, toSentenceCase, countStats, removeExtraSpaces, removeDuplicateLines, sortLines } from "../assets/js/tools/text-utilities.js";
import { timestampToDate, dateToTimestamp, detectUnit } from "../assets/js/tools/timestamp-converter.js";
import { convertNumber, parseBigIntInBase } from "../assets/js/tools/number-converter.js";
import { runRegexWithTimeout, buildHighlightSegments, validateRegexInputs } from "../assets/js/tools/regex-tester.js";

test("hash-generator: NIST test vectors for SHA-256/384/512 and unicode", async () => {
  // Empty string vectors
  assert.equal((await computeHash("", "SHA-256", webcrypto)).value, "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
  assert.equal((await computeHash("", "SHA-384", webcrypto)).value, "38b060a751ac96384cd9327eb1b1e36a21fdb71114be07434c0cc7bf63f6e1da274edebfe76f65fbd51ad2f14898b95b");
  assert.equal((await computeHash("", "SHA-512", webcrypto)).value, "cf83e1357eefb8bdf1542850d66d8007d620e4050b5715dc83f4a921d36ce9ce47d0d13c5d85f2b0ff8318d2877eec2f63b931bd47417a81a538327af927da3e");

  // "abc" vectors
  assert.equal((await computeHash("abc", "SHA-256", webcrypto)).value, "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  assert.equal((await computeHash("abc", "SHA-384", webcrypto)).value, "cb00753f45a35e8bb5a03d699ac65007272c32ab0eded1631a8b605a43ff5bed8086072ba1e7cc2358baeca134c825a7");
  assert.equal((await computeHash("abc", "SHA-512", webcrypto)).value, "ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f");

  // Unicode & invalid algorithm
  assert.equal((await computeHash("café 🚀", "SHA-256", webcrypto)).value.length, 64);
  assert.equal((await computeHash("abc", "MD5", webcrypto)).ok, false);
});

test("uuid-generator: v4 format, fallback getRandomValues, bulk limits", () => {
  const id = generateUuidV4(webcrypto);
  assert.equal(isUuidV4(id), true);

  // Fallback without randomUUID
  const fallbackCrypto = { getRandomValues: (arr) => webcrypto.getRandomValues(arr) };
  for (let i = 0; i < 50; i++) {
    assert.equal(isUuidV4(generateUuidV4(fallbackCrypto)), true);
  }

  const bulk = generateUuids(100, webcrypto);
  assert.equal(bulk.ok, true);
  assert.equal(bulk.value.length, 100);
  assert.equal(new Set(bulk.value).size, 100);

  assert.equal(generateUuids(0, webcrypto).ok, false);
  assert.equal(generateUuids(101, webcrypto).ok, false);
  assert.equal(generateUuids("abc", webcrypto).ok, false);
});

test("color-converter: HEX, RGB and HSL accuracy and validation", () => {
  assert.deepEqual(hexToRgb("#7959EF").value, { r: 121, g: 89, b: 239 });
  assert.deepEqual(hexToRgb("#fff").value, { r: 255, g: 255, b: 255 });
  assert.equal(rgbToHex(121, 89, 239).value, "#7959EF");
  assert.deepEqual(rgbToHsl(255, 0, 0).value, { h: 0, s: 100, l: 50 });
  assert.deepEqual(hslToRgb(120, 100, 50).value, { r: 0, g: 255, b: 0 });
  assert.deepEqual(parseRgbString("rgb(12, 34, 56)").value, { r: 12, g: 34, b: 56 });
  assert.deepEqual(parseHslString("hsl(240, 100%, 50%)").value, { r: 0, g: 0, b: 255 });

  assert.equal(hexToRgb("#GGGGGG").ok, false);
  assert.equal(rgbToHex(300, 0, 0).ok, false);
  assert.equal(hslToRgb(400, 50, 50).ok, false);
  assert.equal(parseRgbString("rgb(10, 20)").ok, false);
});

test("text-utilities: case conversions, counters, dedup, space cleanup, sort", () => {
  assert.equal(toUpper("hello café").value, "HELLO CAFÉ");
  assert.equal(toLower("HELLO").value, "hello");
  assert.equal(toTitleCase("hello world, it's dev-toolkit").value, "Hello World, It's Dev-Toolkit");
  assert.equal(toSentenceCase("HELLO WORLD. second sentence!").value, "Hello world. Second sentence!");

  assert.deepEqual(countStats("").value, { characters: 0, charactersNoSpaces: 0, words: 0, lines: 0 });
  assert.deepEqual(countStats("Hi 🚀\r\nNext").value, { characters: 10, charactersNoSpaces: 7, words: 3, lines: 2 });

  assert.equal(removeExtraSpaces("  a   b \t\t c  \n  d   e ").value, "a b c\nd e");
  assert.equal(removeDuplicateLines("b\na\nb\nc\na").value, "b\na\nc");
  assert.equal(sortLines("item10\nitem2\nitem1", "asc").value, "item1\nitem2\nitem10");
  assert.equal(sortLines("a\nb\nc", "desc").value, "c\nb\na");
});

test("timestamp-converter: epoch, seconds/ms detection, date parsing & validation", () => {
  assert.equal(detectUnit("1700000000"), "seconds");
  assert.equal(detectUnit("1700000000000"), "milliseconds");

  const epoch = timestampToDate("0", "seconds");
  assert.equal(epoch.ok, true);
  assert.equal(epoch.value.isoUtc, "1970-01-01T00:00:00.000Z");

  const ms = timestampToDate("1700000000123", "milliseconds");
  assert.equal(ms.ok, true);
  assert.equal(ms.value.milliseconds, 1700000000123);

  const fromUtc = dateToTimestamp("2026-01-15T12:30:00", "utc");
  assert.equal(fromUtc.ok, true);
  assert.equal(fromUtc.value.isoUtc, "2026-01-15T12:30:00.000Z");

  assert.equal(timestampToDate("not-a-number").ok, false);
  assert.equal(timestampToDate("9999999999999999999").ok, false);
  assert.equal(dateToTimestamp("2026-02-30T00:00:00", "utc").ok, false);
  assert.equal(dateToTimestamp("invalid-date").ok, false);
});

test("number-converter: binary/octal/decimal/hex with negative and >64-bit BigInt", () => {
  assert.deepEqual(convertNumber("255", "decimal").value, {
    binary: "11111111",
    octal: "377",
    decimal: "255",
    hex: "FF",
  });
  assert.deepEqual(convertNumber("-0xFF", "hex").value, {
    binary: "-11111111",
    octal: "-377",
    decimal: "-255",
    hex: "-FF",
  });

  // 2^128 - 1 (exact precision beyond Number.MAX_SAFE_INTEGER)
  const u128Max = "340282366920938463463374607431768211455";
  const res = convertNumber(u128Max, "decimal");
  assert.equal(res.ok, true);
  assert.equal(res.value.hex, "FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF");
  assert.equal(res.value.binary.length, 128);
  assert.equal(parseBigIntInBase(res.value.hex, "hex").value.toString(10), u128Max);

  assert.equal(convertNumber("102", "binary").ok, false);
  assert.equal(convertNumber("89", "octal").ok, false);
  assert.equal(convertNumber("12G", "hex").ok, false);
  assert.equal(convertNumber("", "decimal").ok, false);
});

test("regex-tester: flags, groups, zero-length safety, invalid syntax & worker timeout", async () => {
  assert.equal(validateRegexInputs("abc", "z", "abc").ok, false);

  const named = await runRegexWithTimeout("(?<word>[a-z]+)-(?<num>\\d+)", "gi", "Foo-12 and bar-99");
  assert.equal(named.ok, true);
  assert.equal(named.value.matches.length, 2);
  assert.deepEqual(named.value.matches[0].namedGroups, { word: "Foo", num: "12" });

  // Zero-length match must not hang
  const zero = await runRegexWithTimeout("a*", "g", "aba");
  assert.equal(zero.ok, true);
  assert.ok(zero.value.matches.length >= 2);

  // Invalid regex
  const bad = await runRegexWithTimeout("[unclosed", "g", "abc");
  assert.equal(bad.ok, false);

  // Highlight segments stay pure and reconstruct original text
  const segs = buildHighlightSegments("abc123def", [{ index: 3, length: 3, value: "123" }]);
  assert.equal(segs.map((s) => s.text).join(""), "abc123def");
  assert.equal(segs.filter((s) => s.match).length, 1);

  // Catastrophic backtracking terminates within timeout
  const start = Date.now();
  const timeoutRes = await runRegexWithTimeout("^(a+)+$", "", "a".repeat(32) + "!", { timeoutMs: 250 });
  const elapsed = Date.now() - start;
  assert.equal(timeoutRes.ok, false);
  assert.match(timeoutRes.error, /timed out/i);
  assert.ok(elapsed < 2500, `expected fast termination, took ${elapsed}ms`);
});
