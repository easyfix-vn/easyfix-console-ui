"use client";

export type EasyTimeValue = string | number | Date | null | undefined;

export type EasyTimeTextValue = EasyTimeValue | EasyTimeValue[];

export type EasyTimeTextFormat =
  | "datetime"
  | "date"
  | "time"
  | (string & {});

export interface EasyTimeTextFormatOptions {
  /** IANA 时区或常见时区缩写，如 Asia/Ho_Chi_Minh、UTC、ICT、CST */
  timeZone?: string;
  /** Intl locale，默认 en-CA，便于稳定输出 YYYY-MM-DD */
  locale?: string;
  /** 输出格式，默认 datetime */
  format?: EasyTimeTextFormat;
  /** 是否使用 12 小时制，默认 false */
  hour12?: boolean;
  /** 是否展示 UTC+时区偏移，默认 true */
  showTimeZone?: boolean;
  /** 空值展示文本，默认 "-" */
  emptyText?: string;
  /** 同日区间分隔符，默认 " - " */
  rangeSeparator?: string;
  /** 多日期分组分隔符，默认 "; " */
  groupSeparator?: string;
}

export const EASY_TIME_ZONE_ABBREVIATIONS: Record<string, string> = {
  UTC: "UTC",
  GMT: "UTC",
  ICT: "Asia/Ho_Chi_Minh",
  CST: "Asia/Shanghai",
  HKT: "Asia/Hong_Kong",
  SGT: "Asia/Singapore",
  JST: "Asia/Tokyo",
  KST: "Asia/Seoul",
  IST: "Asia/Kolkata",
  AEST: "Australia/Sydney",
  AEDT: "Australia/Sydney",
  PST: "America/Los_Angeles",
  PDT: "America/Los_Angeles",
  MST: "America/Denver",
  MDT: "America/Denver",
  EST: "America/New_York",
  EDT: "America/New_York",
  BST: "Europe/London",
  CET: "Europe/Paris",
  CEST: "Europe/Paris",
};

function isValidDate(date: Date): boolean {
  return Number.isFinite(date.getTime());
}

// Share formatter instances across cells without retaining every user-supplied locale.
const formatterCache = new Map<string, Intl.DateTimeFormat>();
const MAX_FORMATTERS = 32;

function getFormatter(locale: string, timeZone: string, hour12: boolean) {
  const key = JSON.stringify([locale, timeZone, hour12]);
  const cached = formatterCache.get(key);
  if (cached) return cached;

  const formatter = new Intl.DateTimeFormat(locale, {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    ...(hour12 ? { hour12: true } : { hourCycle: "h23" }),
  });
  if (formatterCache.size >= MAX_FORMATTERS) {
    const oldest = formatterCache.keys().next().value;
    if (oldest !== undefined) formatterCache.delete(oldest);
  }
  formatterCache.set(key, formatter);
  return formatter;
}

// A synchronous table render shares one lookup. Re-read on the next turn so an
// operating-system time zone change does not leave a stale default.
let environmentTimeZone: string | undefined;

function getEnvironmentTimeZone(): string {
  if (environmentTimeZone !== undefined) return environmentTimeZone;
  try {
    environmentTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    queueMicrotask(() => { environmentTimeZone = undefined; });
    return environmentTimeZone;
  } catch {
    return "UTC";
  }
}

export function isValidTimeZone(timeZone: string): boolean {
  try {
    getFormatter("en-US", timeZone, false);
    return true;
  } catch {
    return false;
  }
}

export function resolveTimeZone(timeZone?: string): string {
  const candidate = timeZone?.trim();

  if (candidate) {
    const upperCandidate = candidate.toUpperCase();
    const mappedTimeZone = EASY_TIME_ZONE_ABBREVIATIONS[upperCandidate];

    if (mappedTimeZone) {
      return mappedTimeZone;
    }

    if (isValidTimeZone(candidate)) {
      return candidate;
    }
  }

  const environmentTimeZone = getEnvironmentTimeZone();
  return isValidTimeZone(environmentTimeZone) ? environmentTimeZone : "UTC";
}

export function getTimeZoneLabel(
  timeZone?: string,
  resolvedTimeZone = resolveTimeZone(timeZone),
  locale = "en-US",
  date = new Date(),
): string {
  return getTimeZoneOffsetLabel(timeZone, resolvedTimeZone, locale, date);
}

function getTimeZoneOffsetMinutes(
  timeZone: string,
  date: Date,
): number | undefined {
  try {
    // Offset arithmetic needs Gregorian dates and Latin digits regardless of
    // the locale used for the visible date (e.g. th-TH or ar-EG).
    const parts = getFormatter("en-US", timeZone, false).formatToParts(date);
    const getPart = (type: Intl.DateTimeFormatPartTypes) =>
      parts.find((part) => part.type === type)?.value ?? "0";
    const year = Number(getPart("year"));
    const month = Number(getPart("month"));
    const day = Number(getPart("day"));
    const hour = Number(getPart("hour")) % 24;
    const minute = Number(getPart("minute"));
    const second = Number(getPart("second"));
    const zonedTimestamp = Date.UTC(year, month - 1, day, hour, minute, second);

    return Number.isFinite(zonedTimestamp)
      ? Math.round((zonedTimestamp - date.getTime()) / 60_000)
      : undefined;
  } catch {
    return undefined;
  }
}

function formatOffsetMinutes(offsetMinutes: number): string {
  const sign = offsetMinutes >= 0 ? "+" : "-";
  const absoluteOffset = Math.abs(offsetMinutes);
  const hours = Math.floor(absoluteOffset / 60);
  const minutes = absoluteOffset % 60;

  if (minutes === 0) {
    return `UTC${sign}${String(hours).padStart(2, "0")}`;
  }

  return `UTC${sign}${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function getTimeZoneOffsetLabel(
  timeZone?: string,
  resolvedTimeZone = resolveTimeZone(timeZone),
  locale = "en-US",
  date = new Date(),
): string {
  // Retained for callers of the positional API. UTC labels always use Latin digits.
  void locale;
  const offsetMinutes = getTimeZoneOffsetMinutes(resolvedTimeZone, date);
  return offsetMinutes === undefined
    ? resolvedTimeZone
    : formatOffsetMinutes(offsetMinutes);
}

function parseTimestamp(value: number): Date | undefined {
  if (!Number.isFinite(value)) {
    return undefined;
  }

  const milliseconds =
    Math.abs(value) < 100_000_000_000 ? value * 1000 : value;
  const date = new Date(milliseconds);

  return isValidDate(date) ? date : undefined;
}

export function parseEasyTimeValue(value: EasyTimeValue): Date | undefined {
  if (value === null || value === undefined || value === "") {
    return undefined;
  }

  if (value instanceof Date) {
    return isValidDate(value) ? value : undefined;
  }

  if (typeof value === "number") {
    return parseTimestamp(value);
  }

  const text = String(value).trim();

  if (!text) {
    return undefined;
  }

  if (/^-?\d+(\.\d+)?$/.test(text)) {
    return parseTimestamp(Number(text));
  }

  const date = new Date(text);
  return isValidDate(date) ? date : undefined;
}

function normalizeTimeValues(value: EasyTimeTextValue | undefined): Date[] {
  const values = Array.isArray(value) ? value : [value];

  return values
    .map(parseEasyTimeValue)
    .filter((date): date is Date => Boolean(date))
    .sort((left, right) => left.getTime() - right.getTime());
}

function formatLocalTime(
  date: Date,
  formatter: Intl.DateTimeFormat,
  format: EasyTimeTextFormat,
): { dateKey: string; text: string } {
  const parts = formatter.formatToParts(date);
  const getPart = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
  const year = getPart("year");
  const month = getPart("month");
  const day = getPart("day");
  const dateKey = `${year}-${month}-${day}`;
  if (format === "date") return { dateKey, text: dateKey };

  const hour = getPart("hour");
  const minute = getPart("minute");
  const dayPeriod = getPart("dayPeriod");
  if (format === "datetime" || format === "time") {
    return { dateKey, text: `${hour}:${minute}${dayPeriod ? ` ${dayPeriod}` : ""}` };
  }

  const second = getPart("second");
  const zero = /^[0-9]/.test(month)
    ? "0"
    : new Intl.NumberFormat(formatter.resolvedOptions().locale).format(0);
  const unpad = (value: string) =>
    value.startsWith(zero) && value.length > zero.length ? value.slice(zero.length) : value;
  const values: Record<string, string> = {
    YYYY: year,
    YY: year.slice(-2),
    MM: month,
    M: unpad(month),
    DD: day,
    D: unpad(day),
    HH: hour,
    H: unpad(hour),
    mm: minute,
    m: unpad(minute),
    ss: second,
    s: unpad(second),
    A: dayPeriod,
  };

  const text = format.replace(
    /YYYY|YY|MM|M|DD|D|HH|H|mm|m|ss|s|A/g,
    (token) => values[token] ?? token,
  );
  return { dateKey, text };
}

export function formatTimeText(
  value: EasyTimeTextValue | undefined,
  {
    timeZone,
    locale = "en-CA",
    format = "datetime",
    hour12 = false,
    showTimeZone = true,
    emptyText = "-",
    rangeSeparator = " - ",
    groupSeparator = "; ",
  }: EasyTimeTextFormatOptions = {},
): string {
  const dates = normalizeTimeValues(value);

  if (dates.length === 0) {
    return emptyText;
  }

  const resolvedTimeZone = resolveTimeZone(timeZone);
  const formatter = getFormatter(locale, resolvedTimeZone, hour12);
  const groups = new Map<string, { date: Date; text: string }[]>();
  for (const date of dates) {
    const { dateKey, text } = formatLocalTime(date, formatter, format);
    const group = groups.get(dateKey);
    if (group) group.push({ date, text });
    else groups.set(dateKey, [{ date, text }]);
  }

  return Array.from(groups, ([dateKey, group]) => {
    if (format === "date") return dateKey;

    // Built-in ranges show the endpoints. Custom templates keep every value.
    const endpoints = format === "time" || format === "datetime";
    const points = endpoints && group.length > 2 ? [group[0], group[group.length - 1]] : group;
    const prefix = format === "datetime" ? `${dateKey} ` : "";
    const labels = showTimeZone
      ? points.map(({ date }) => getTimeZoneLabel(timeZone, resolvedTimeZone, locale, date))
      : [];
    // During a clock change the same local hour may occur twice. Label both
    // endpoints in that case, otherwise show the shared offset once.
    const mixed = labels.some((label) => label !== labels[0]);
    const text = points
      .map(({ text }, index) => mixed ? `${text} ${labels[index]}` : text)
      .join(rangeSeparator);
    return prefix + text + (labels.length && !mixed ? ` ${labels[0]}` : "");
  }).join(groupSeparator);
}
