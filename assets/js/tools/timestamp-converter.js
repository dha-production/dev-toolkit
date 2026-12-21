/**
 * timestamp-converter.js — Unix timestamp and human-readable date conversion.
 */
import { h } from "../core/dom.js";
import { fail, isBlank, ok } from "../core/validation.js";
import { actionButton, copyButton, noteBox, panel, selectField, statusLine, textField, toolbar } from "../components/tool-ui.js";

export const meta = {
  id: "timestamp-converter",
  title: "Unix Timestamp Converter",
  description: "Convert Unix timestamps (seconds or milliseconds) to UTC/local dates and back.",
  category: "conversion",
  icon: "clock",
  keywords: ["unix", "timestamp", "epoch", "date", "time", "utc", "seconds", "milliseconds", "iso"],
};

const MAX_DATE_MS = 8_640_000_000_000_000;
const MIN_DATE_MS = -MAX_DATE_MS;

export function detectUnit(rawString) {
  const cleaned = String(rawString).trim().replace(/^[+-]/, "");
  return cleaned.length >= 13 ? "milliseconds" : "seconds";
}

export function getCurrentTimestamp(nowFn = Date.now) {
  const ms = Math.trunc(nowFn());
  return {
    seconds: Math.floor(ms / 1000),
    milliseconds: ms,
    isoUtc: new Date(ms).toISOString(),
  };
}

function formatRelative(targetMs, nowMs = Date.now()) {
  const diffSec = Math.round((targetMs - nowMs) / 1000);
  const abs = Math.abs(diffSec);
  if (abs < 5) return "just now";
  const units = [
    ["year", 31_536_000],
    ["month", 2_592_000],
    ["day", 86_400],
    ["hour", 3_600],
    ["minute", 60],
    ["second", 1],
  ];
  for (const [label, size] of units) {
    if (abs >= size) {
      const value = Math.floor(abs / size);
      const plural = value === 1 ? "" : "s";
      return diffSec < 0 ? `${value} ${label}${plural} ago` : `in ${value} ${label}${plural}`;
    }
  }
  return "just now";
}

/**
 * Converts a Unix timestamp to human-readable representations.
 * @param {string|number} input
 * @param {"seconds"|"milliseconds"|"auto"} [unit="auto"]
 */
export function timestampToDate(input, unit = "auto", nowFn = Date.now) {
  const raw = String(input ?? "").trim();
  if (isBlank(raw)) return fail("Enter a Unix timestamp first.");
  if (!/^[+-]?\d+$/.test(raw)) {
    return fail("Invalid timestamp. Enter a whole number (for example 1700000000 or 1700000000000).");
  }
  if (!["seconds", "milliseconds", "auto"].includes(unit)) {
    return fail("Unit must be seconds, milliseconds, or auto.");
  }

  const resolvedUnit = unit === "auto" ? detectUnit(raw) : unit;
  const num = Number(raw);
  if (!Number.isSafeInteger(num)) {
    return fail("Timestamp is outside the safe integer range.");
  }

  const ms = resolvedUnit === "seconds" ? num * 1000 : num;
  if (!Number.isFinite(ms) || ms < MIN_DATE_MS || ms > MAX_DATE_MS) {
    return fail("Timestamp is outside the supported JavaScript Date range.");
  }

  const date = new Date(ms);
  if (Number.isNaN(date.getTime())) {
    return fail("Could not construct a valid date from this timestamp.");
  }

  return ok({
    unit: resolvedUnit,
    milliseconds: ms,
    seconds: Math.floor(ms / 1000),
    isoUtc: date.toISOString(),
    utcString: date.toUTCString(),
    localString: date.toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      timeZoneName: "short",
    }),
    relative: formatRelative(ms, nowFn()),
  });
}

/**
 * Parses a date/time string into Unix timestamps.
 * Supports ISO 8601 strings and `YYYY-MM-DD[T| ]HH:mm[:ss[.SSS]]`.
 * @param {string} dateInput
 * @param {"local"|"utc"} [timezone="local"]
 */
export function dateToTimestamp(dateInput, timezone = "local") {
  const raw = String(dateInput ?? "").trim();
  if (isBlank(raw)) return fail("Enter a date and time first.");
  if (timezone !== "local" && timezone !== "utc") {
    return fail("Timezone must be local or utc.");
  }

  // Strictly handle naive YYYY-MM-DD or YYYY-MM-DD[T ]HH:mm(:ss(.SSS))?
  const naive = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?)?$/.exec(raw);
  let date;
  if (naive) {
    const year = Number(naive[1]);
    const month = Number(naive[2]);
    const day = Number(naive[3]);
    const hour = Number(naive[4] ?? 0);
    const minute = Number(naive[5] ?? 0);
    const second = Number(naive[6] ?? 0);
    const msPart = naive[7] ? Number(naive[7].padEnd(3, "0")) : 0;

    if (month < 1 || month > 12 || day < 1 || day > 31 || hour > 23 || minute > 59 || second > 59) {
      return fail("Invalid date or time values.");
    }

    if (timezone === "utc") {
      date = new Date(Date.UTC(year, month - 1, day, hour, minute, second, msPart));
      if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
        return fail("That calendar date does not exist.");
      }
    } else {
      date = new Date(year, month - 1, day, hour, minute, second, msPart);
      if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
        return fail("That calendar date does not exist.");
      }
    }
  } else {
    date = new Date(raw);
  }

  const ms = date.getTime();
  if (!Number.isFinite(ms) || ms < MIN_DATE_MS || ms > MAX_DATE_MS) {
    return fail("Invalid date format. Try 2026-01-15T12:30:00 or 2026-01-15T12:30:00Z.");
  }

  return ok({
    seconds: Math.floor(ms / 1000),
    milliseconds: ms,
    isoUtc: date.toISOString(),
    localString: date.toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      timeZoneName: "short",
    }),
  });
}

function kvRow(label, valueEl, ctx) {
  return h(
    "div",
    { class: "kv-row" },
    h("span", { class: "kv-row__label" }, label),
    valueEl,
    copyButton(() => (valueEl.textContent === "—" ? "" : valueEl.textContent), ctx, "Copy"),
  );
}

function toLocalDateTimeValue(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export function mount(container, ctx) {
  const status = statusLine();

  // Current timestamp live banner
  const nowSecEl = h("output", { class: "kv-row__value mono" });
  const nowMsEl = h("output", { class: "kv-row__value mono" });
  const nowIsoEl = h("span", { class: "field__hint" });

  const refreshNow = () => {
    const now = getCurrentTimestamp();
    nowSecEl.textContent = String(now.seconds);
    nowMsEl.textContent = String(now.milliseconds);
    nowIsoEl.textContent = `UTC: ${now.isoUtc}`;
    return now;
  };
  const initialNow = refreshNow();

  // Panel 1: Timestamp -> Date
  const tsInput = textField({ label: "Unix timestamp", value: String(initialNow.seconds), placeholder: "1700000000", attrs: { inputmode: "numeric" } });
  const tsUnit = selectField({
    label: "Unit",
    options: [["auto", "Auto-detect"], ["seconds", "Seconds (s)"], ["milliseconds", "Milliseconds (ms)"]],
    value: "auto",
  });
  const outUtcIso = h("output", { class: "kv-row__value mono" }, "—");
  const outUtcStr = h("output", { class: "kv-row__value" }, "—");
  const outLocal = h("output", { class: "kv-row__value" }, "—");
  const outRel = h("output", { class: "kv-row__value" }, "—");
  const outSec = h("output", { class: "kv-row__value mono" }, "—");
  const outMs = h("output", { class: "kv-row__value mono" }, "—");

  const convertTs = () => {
    const res = timestampToDate(tsInput.input.value, tsUnit.select.value);
    if (!res.ok) {
      [outUtcIso, outUtcStr, outLocal, outRel, outSec, outMs].forEach((el) => (el.textContent = "—"));
      return status.error(res.error);
    }
    outUtcIso.textContent = res.value.isoUtc;
    outUtcStr.textContent = res.value.utcString;
    outLocal.textContent = res.value.localString;
    outRel.textContent = res.value.relative;
    outSec.textContent = String(res.value.seconds);
    outMs.textContent = String(res.value.milliseconds);
    status.ok(`Converted (${res.value.unit}).`);
  };

  // Panel 2: Date -> Timestamp
  const dateInput = textField({
    label: "Date & time",
    value: toLocalDateTimeValue(new Date(initialNow.milliseconds)),
    placeholder: "2026-01-15T12:30:00",
    hint: "Accepts YYYY-MM-DD, YYYY-MM-DDTHH:mm:ss, or full ISO 8601 strings.",
  });
  const tzSelect = selectField({
    label: "Interpret naive date as",
    options: [["local", "Local timezone"], ["utc", "UTC"]],
    value: "local",
  });
  const dOutSec = h("output", { class: "kv-row__value mono" }, "—");
  const dOutMs = h("output", { class: "kv-row__value mono" }, "—");
  const dOutIso = h("output", { class: "kv-row__value mono" }, "—");

  const convertDate = () => {
    const res = dateToTimestamp(dateInput.input.value, tzSelect.select.value);
    if (!res.ok) {
      [dOutSec, dOutMs, dOutIso].forEach((el) => (el.textContent = "—"));
      return status.error(res.error);
    }
    dOutSec.textContent = String(res.value.seconds);
    dOutMs.textContent = String(res.value.milliseconds);
    dOutIso.textContent = res.value.isoUtc;
    status.ok("Converted date to Unix timestamp.");
  };

  const timer = setInterval(refreshNow, 1000);

  container.append(
    panel({
      title: "Current Unix Timestamp",
      actions: [
        actionButton({
          label: "Use current",
          variant: "secondary",
          onClick: () => {
            const now = refreshNow();
            tsInput.input.value = String(now.seconds);
            tsUnit.select.value = "seconds";
            dateInput.input.value = toLocalDateTimeValue(new Date(now.milliseconds));
            convertTs();
            convertDate();
          },
        }),
        actionButton({ label: "Refresh", variant: "ghost", iconName: "clock", onClick: refreshNow }),
      ],
      children: [
        h("div", { class: "kv-list" }, kvRow("Seconds", nowSecEl, ctx), kvRow("Milliseconds", nowMsEl, ctx)),
        nowIsoEl,
      ],
    }),
    status.el,
    h(
      "div",
      { class: "tool-grid" },
      panel({
        title: "Timestamp → Human Date",
        children: [
          tsInput.root,
          tsUnit.root,
          toolbar(actionButton({ label: "Convert", iconName: "play", variant: "primary", primary: true, onClick: convertTs })),
          h(
            "div",
            { class: "kv-list" },
            kvRow("UTC (ISO 8601)", outUtcIso, ctx),
            kvRow("UTC string", outUtcStr, ctx),
            kvRow("Local time", outLocal, ctx),
            kvRow("Relative", outRel, ctx),
            kvRow("Seconds", outSec, ctx),
            kvRow("Milliseconds", outMs, ctx),
          ),
        ],
      }),
      panel({
        title: "Date → Unix Timestamp",
        children: [
          dateInput.root,
          tzSelect.root,
          toolbar(actionButton({ label: "Convert", iconName: "play", variant: "primary", onClick: convertDate })),
          h(
            "div",
            { class: "kv-list" },
            kvRow("Seconds", dOutSec, ctx),
            kvRow("Milliseconds", dOutMs, ctx),
            kvRow("UTC (ISO 8601)", dOutIso, ctx),
          ),
        ],
      }),
    ),
    noteBox("Unix timestamps count seconds or milliseconds since 1970-01-01T00:00:00Z (UTC). Auto-detect treats 13+ digits as milliseconds."),
  );

  convertTs();
  convertDate();

  return () => clearInterval(timer);
}
