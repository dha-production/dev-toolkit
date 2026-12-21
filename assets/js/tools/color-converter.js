/**
 * color-converter.js — HEX / RGB / HSL conversion.
 */
import { h } from "../core/dom.js";
import { fail, ok } from "../core/validation.js";
import { copyButton, noteBox, panel, statusLine, textField } from "../components/tool-ui.js";

export const meta = {
  id: "color-converter",
  title: "Color Converter",
  description: "Convert between HEX, RGB and HSL with a color picker and live preview.",
  category: "conversion",
  icon: "palette",
  keywords: ["color", "colour", "hex", "rgb", "hsl", "picker", "css"],
};

const isByte = (n) => Number.isInteger(n) && n >= 0 && n <= 255;
const toByte = (text) => (/^\d{1,3}$/.test(text.trim()) ? Number(text.trim()) : NaN);

export function hexToRgb(hex) {
  const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(hex).trim());
  if (!match) return fail("Invalid HEX color. Use 3 or 6 hexadecimal digits, for example #7959EF.");
  let digits = match[1];
  if (digits.length === 3) digits = [...digits].map((c) => c + c).join("");
  const value = parseInt(digits, 16);
  return ok({ r: (value >> 16) & 255, g: (value >> 8) & 255, b: value & 255 });
}

export function rgbToHex(r, g, b) {
  if (![r, g, b].every(isByte)) return fail("RGB values must be whole numbers from 0 to 255.");
  return ok("#" + [r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("").toUpperCase());
}

/** Returns h (0-360), s and l (0-100), rounded to whole numbers. */
export function rgbToHsl(r, g, b) {
  if (![r, g, b].every(isByte)) return fail("RGB values must be whole numbers from 0 to 255.");
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const delta = max - min;
  const l = (max + min) / 2;
  let hue = 0, s = 0;
  if (delta !== 0) {
    s = delta / (1 - Math.abs(2 * l - 1));
    if (max === rn) hue = ((gn - bn) / delta) % 6;
    else if (max === gn) hue = (bn - rn) / delta + 2;
    else hue = (rn - gn) / delta + 4;
    hue *= 60;
    if (hue < 0) hue += 360;
  }
  return ok({ h: Math.round(hue) % 360, s: Math.round(s * 100), l: Math.round(l * 100) });
}

export function hslToRgb(hue, s, l) {
  if (!(Number.isFinite(hue) && hue >= 0 && hue <= 360)) return fail("Hue must be between 0 and 360.");
  if (!(Number.isFinite(s) && s >= 0 && s <= 100) || !(Number.isFinite(l) && l >= 0 && l <= 100)) return fail("Saturation and lightness must be between 0 and 100.");
  const sn = s / 100, ln = l / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = ln - c / 2;
  const sector = Math.floor((hue % 360) / 60);
  const [r1, g1, b1] = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][sector];
  const to = (v) => Math.round((v + m) * 255);
  return ok({ r: to(r1), g: to(g1), b: to(b1) });
}

/** Accepts "rgb(1, 2, 3)", "1, 2, 3" or "1 2 3". */
export function parseRgbString(text) {
  const inner = /^rgb\(\s*(.*?)\s*\)$/i.exec(text.trim())?.[1] ?? text.trim();
  const parts = inner.split(/[\s,]+/).filter(Boolean);
  if (parts.length !== 3) return fail("RGB needs three numbers, for example rgb(121, 89, 239).");
  const [r, g, b] = parts.map(toByte);
  if (![r, g, b].every(isByte)) return fail("RGB values must be whole numbers from 0 to 255.");
  return ok({ r, g, b });
}

/** Accepts "hsl(250, 80%, 62%)", "250, 80%, 62%" or "250 80 62". */
export function parseHslString(text) {
  const inner = /^hsl\(\s*(.*?)\s*\)$/i.exec(text.trim())?.[1] ?? text.trim();
  const parts = inner.replace(/%/g, "").split(/[\s,]+/).filter(Boolean);
  if (parts.length !== 3 || !parts.every((p) => /^\d{1,3}(\.\d+)?$/.test(p))) return fail("HSL needs three numbers, for example hsl(250, 80%, 62%).");
  const [hue, s, l] = parts.map(Number);
  return hslToRgb(hue, s, l);
}

export const formatRgb = ({ r, g, b }) => `rgb(${r}, ${g}, ${b})`;
export const formatHsl = ({ h: hue, s, l }) => `hsl(${hue}, ${s}%, ${l}%)`;

/** Builds every representation from an {r,g,b} object. */
export function describeColor(rgb) {
  const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
  if (!hex.ok) return hex;
  if (!hsl.ok) return hsl;
  return ok({ hex: hex.value, rgb: formatRgb(rgb), hsl: formatHsl(hsl.value) });
}

export function mount(container, ctx) {
  const status = statusLine();
  const preview = h("div", { class: "color-preview", role: "img", "aria-label": "Color preview" });
  const picker = h("input", { type: "color", class: "color-picker", id: "color-picker", "aria-label": "Pick a color", value: "#7959ef" });

  const fields = {
    hex: textField({ label: "HEX", value: "#7959EF", placeholder: "#7959EF" }),
    rgb: textField({ label: "RGB", value: "rgb(121, 89, 239)", placeholder: "rgb(121, 89, 239)" }),
    hsl: textField({ label: "HSL", value: "hsl(250, 83%, 63%)", placeholder: "hsl(250, 83%, 63%)" }),
  };
  const parsers = { hex: (t) => hexToRgb(t), rgb: parseRgbString, hsl: parseHslString };

  function render(rgb, source) {
    const described = describeColor(rgb);
    for (const key of Object.keys(fields)) {
      fields[key].input.removeAttribute("aria-invalid");
      if (key !== source) fields[key].input.value = described.value[key];
    }
    preview.style.backgroundColor = described.value.hex;
    picker.value = described.value.hex.toLowerCase();
    status.clear();
  }

  for (const key of Object.keys(fields)) {
    fields[key].input.addEventListener("input", () => {
      const result = parsers[key](fields[key].input.value);
      if (!result.ok) {
        fields[key].input.setAttribute("aria-invalid", "true");
        return status.error(result.error);
      }
      render(result.value, key);
    });
  }
  picker.addEventListener("input", () => render(hexToRgb(picker.value).value, null));

  const row = (key) => h("div", { class: "color-row" }, fields[key].root, copyButton(() => fields[key].input.value, ctx));

  container.append(
    status.el,
    h(
      "div",
      { class: "tool-grid" },
      panel({ title: "Preview", children: [preview, h("label", { class: "field__label", for: "color-picker" }, "Color picker"), picker] }),
      panel({ title: "Values", children: [row("hex"), row("rgb"), row("hsl")] }),
    ),
    noteBox("HSL values are rounded to whole numbers, so converting back may differ by 1 in an RGB channel."),
  );
  render(hexToRgb("#7959EF").value, null);
}
