/**
 * number-converter.js — arbitrary-precision base converter using BigInt.
 */
import { h } from "../core/dom.js";
import { LIMITS, fail, isBlank, ok } from "../core/validation.js";
import { actionButton, copyButton, noteBox, panel, statusLine, textField, toolbar } from "../components/tool-ui.js";

export const meta = {
  id: "number-converter",
  title: "Number Base Converter",
  description: "Convert arbitrarily large integers between binary, octal, decimal and hexadecimal using BigInt.",
  category: "conversion",
  icon: "calculator",
  keywords: ["number", "base", "binary", "octal", "decimal", "hex", "hexadecimal", "bigint", "radix"],
};

export const BASES = Object.freeze({
  binary: { radix: 2, label: "Binary (Base 2)", prefix: "0b", pattern: /^[01]+$/, placeholder: "11111111" },
  octal: { radix: 8, label: "Octal (Base 8)", prefix: "0o", pattern: /^[0-7]+$/, placeholder: "377" },
  decimal: { radix: 10, label: "Decimal (Base 10)", prefix: "", pattern: /^\d+$/, placeholder: "255" },
  hex: { radix: 16, label: "Hexadecimal (Base 16)", prefix: "0x", pattern: /^[0-9a-fA-F]+$/, placeholder: "FF" },
});

const BASE_KEYS = Object.keys(BASES);

/**
 * Parses an integer string in the given base into a BigInt.
 * Allows optional leading sign (+/-), matching prefix (0b/0o/0x), spaces, and underscores.
 */
export function parseBigIntInBase(text, baseKey) {
  const base = BASES[baseKey];
  if (!base) return fail(`Unsupported base: ${baseKey}`);
  const raw = String(text ?? "").trim();
  if (raw.length > LIMITS.maxNumberChars) {
    return fail(`Input is too large. The limit is ${LIMITS.maxNumberChars.toLocaleString("en-US")} characters.`);
  }
  if (isBlank(raw)) return fail("Enter an integer value.");

  let cleaned = raw.replace(/[\s_]+/g, "");
  let negative = false;
  if (cleaned.startsWith("-")) {
    negative = true;
    cleaned = cleaned.slice(1);
  } else if (cleaned.startsWith("+")) {
    cleaned = cleaned.slice(1);
  }

  if (base.prefix && cleaned.toLowerCase().startsWith(base.prefix)) {
    cleaned = cleaned.slice(base.prefix.length);
  }

  if (!cleaned || !base.pattern.test(cleaned)) {
    return fail(`Invalid ${base.label} value.`);
  }

  try {
    const unsigned = BigInt(base.prefix ? `${base.prefix}${cleaned}` : cleaned);
    return ok(negative && unsigned !== 0n ? -unsigned : unsigned);
  } catch {
    return fail(`Could not parse ${base.label} value.`);
  }
}

export function formatBigIntAllBases(value) {
  if (typeof value !== "bigint") return fail("Value must be a BigInt.");
  const negative = value < 0n;
  const abs = negative ? -value : value;
  const sign = negative ? "-" : "";
  return ok({
    binary: sign + abs.toString(2),
    octal: sign + abs.toString(8),
    decimal: sign + abs.toString(10),
    hex: sign + abs.toString(16).toUpperCase(),
  });
}

export function convertNumber(text, fromBase) {
  const parsed = parseBigIntInBase(text, fromBase);
  if (!parsed.ok) return parsed;
  return formatBigIntAllBases(parsed.value);
}

export function mount(container, ctx) {
  const status = statusLine();
  const fields = {};

  BASE_KEYS.forEach((key) => {
    fields[key] = textField({
      label: BASES[key].label,
      placeholder: BASES[key].placeholder,
      attrs: { class: "input mono" },
    });
  });

  const clearErrors = () => BASE_KEYS.forEach((k) => fields[k].input.removeAttribute("aria-invalid"));

  const applyFrom = (sourceKey, rawValue) => {
    clearErrors();
    if (isBlank(rawValue)) {
      BASE_KEYS.forEach((k) => { if (k !== sourceKey) fields[k].input.value = ""; });
      status.clear();
      return;
    }
    const res = convertNumber(rawValue, sourceKey);
    if (!res.ok) {
      if (sourceKey) fields[sourceKey].input.setAttribute("aria-invalid", "true");
      BASE_KEYS.forEach((k) => { if (k !== sourceKey) fields[k].input.value = ""; });
      return status.error(res.error);
    }
    BASE_KEYS.forEach((k) => {
      if (k !== sourceKey) fields[k].input.value = res.value[k];
    });
    status.ok(`Converted from ${BASES[sourceKey].label}.`);
  };

  BASE_KEYS.forEach((key) => {
    fields[key].input.addEventListener("input", () => applyFrom(key, fields[key].input.value));
  });

  const rows = BASE_KEYS.map((key) =>
    h("div", { class: "color-row" }, fields[key].root, copyButton(() => fields[key].input.value, ctx)),
  );

  const loadSample = (decimalValue, label) => {
    fields.decimal.input.value = decimalValue;
    applyFrom("decimal", decimalValue);
    status.info(`Loaded ${label}.`);
  };

  container.append(
    toolbar(
      actionButton({ label: "Sample: 255", onClick: () => loadSample("255", "255") }),
      actionButton({ label: "Sample: 2¹²⁸ − 1", onClick: () => loadSample("340282366920938463463374607431768211455", "max 128-bit unsigned integer") }),
      actionButton({
        label: "Clear",
        iconName: "trash",
        variant: "ghost",
        onClick: () => {
          clearErrors();
          BASE_KEYS.forEach((k) => (fields[k].input.value = ""));
          status.clear();
          fields.decimal.input.focus();
        },
      }),
    ),
    status.el,
    panel({ title: "Real-Time Conversion", children: rows }),
    noteBox("Powered by JavaScript BigInt, so 64-bit, 128-bit and larger integers convert accurately with no floating-point precision loss. Negative values and prefixes (0b, 0o, 0x) are supported."),
  );

  loadSample("255", "255");
  status.clear();
}
