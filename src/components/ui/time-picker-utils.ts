export type TimePickerRole = "single" | "start" | "end";
export type SelectableRange = string | string[];

export type DisabledTimeConfig = {
  disabledHours?: number[];
  disabledMinutes?: (hour: number) => number[];
  disabledSeconds?: (hour: number, minute: number) => number[];
};

export type DisabledTime = (
  date: Date,
  role: TimePickerRole,
) => DisabledTimeConfig;

export type TimeConstraintOptions = {
  selectableRange?: SelectableRange;
  disabledTime?: DisabledTime;
  role?: TimePickerRole;
  showSeconds?: boolean;
  hourStep?: number;
  minuteStep?: number;
  secondStep?: number;
};

type ParsedRange = readonly [start: number, end: number];
export type TimeUnit = "hour" | "minute" | "second";
type FixedTime = Partial<Record<TimeUnit, number>>;

export function clampStep(step: number | undefined, maximum: number): number {
  if (!Number.isFinite(step) || !step) return 1;
  return Math.min(maximum, Math.max(1, Math.floor(step)));
}

function parseClock(value: string): number | undefined {
  const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(value.trim());
  if (!match) return undefined;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  const second = Number(match[3] ?? 0);
  if (hour > 23 || minute > 59 || second > 59) return undefined;
  return hour * 3600 + minute * 60 + second;
}

export function parseSelectableRange(
  selectableRange?: SelectableRange,
): ParsedRange[] {
  if (!selectableRange) return [];
  const values = Array.isArray(selectableRange)
    ? selectableRange
    : [selectableRange];

  return values.flatMap((item) => {
    const [startText, endText, ...rest] = item.split(/\s*-\s*/);
    if (!startText || !endText || rest.length > 0) return [];
    const start = parseClock(startText);
    const end = parseClock(endText);
    return start === undefined || end === undefined || start > end
      ? []
      : [[start, end] as const];
  });
}

export function applyTimeValue(base: Date, value: string | Date): Date {
  const target = new Date(base);
  if (value instanceof Date) {
    target.setHours(
      value.getHours(),
      value.getMinutes(),
      value.getSeconds(),
      0,
    );
    return target;
  }

  const total = parseClock(value) ?? 0;
  target.setHours(
    Math.floor(total / 3600),
    Math.floor((total % 3600) / 60),
    total % 60,
    0,
  );
  return target;
}

export function formatTimeValue(date: Date, showSeconds = false): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  const result = `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  return showSeconds ? `${result}:${pad(date.getSeconds())}` : result;
}

export function isAllowedWithRanges(
  date: Date,
  options: TimeConstraintOptions,
  ranges: ParsedRange[],
): boolean {
  const hourStep = clampStep(options.hourStep, 24);
  const minuteStep = clampStep(options.minuteStep, 60);
  const secondStep = clampStep(options.secondStep, 60);
  const second = options.showSeconds ? date.getSeconds() : 0;

  if (
    date.getHours() % hourStep !== 0 ||
    date.getMinutes() % minuteStep !== 0 ||
    (options.showSeconds && second % secondStep !== 0)
  ) {
    return false;
  }

  if (options.selectableRange) {
    if (ranges.length === 0) return false;
    const total = date.getHours() * 3600 + date.getMinutes() * 60 + second;
    if (!ranges.some(([start, end]) => total >= start && total <= end)) {
      return false;
    }
  }

  const config = options.disabledTime?.(date, options.role ?? "single");
  if (config?.disabledHours?.includes(date.getHours())) return false;
  if (config?.disabledMinutes?.(date.getHours()).includes(date.getMinutes())) {
    return false;
  }
  if (
    options.showSeconds &&
    config?.disabledSeconds
      ? config
          .disabledSeconds(date.getHours(), date.getMinutes())
          .includes(second)
      : false
  ) {
    return false;
  }

  return true;
}

export function isTimeAllowed(
  date: Date | undefined,
  options: TimeConstraintOptions = {},
): boolean {
  if (!date) return false;
  return isAllowedWithRanges(
    date,
    options,
    parseSelectableRange(options.selectableRange),
  );
}

export function valuesForStep(maximum: number, step: number, current?: number): number[] {
  const values = Array.from(
    { length: Math.ceil(maximum / step) },
    (_, index) => index * step,
  ).filter((value) => value < maximum);
  if (current !== undefined && !values.includes(current)) values.push(current);
  return values.sort((a, b) => a - b);
}

export function findAllowedTime(
  base: Date,
  options: TimeConstraintOptions,
  ranges: ParsedRange[],
  fixed?: FixedTime,
): Date | undefined {
  const hours =
    fixed?.hour !== undefined
      ? [fixed.hour]
      : valuesForStep(24, clampStep(options.hourStep, 24));
  const minutes =
    fixed?.minute !== undefined
      ? [fixed.minute]
      : valuesForStep(60, clampStep(options.minuteStep, 60));
  const seconds = options.showSeconds
    ? fixed?.second !== undefined
      ? [fixed.second]
      : valuesForStep(60, clampStep(options.secondStep, 60))
    : [0];

  for (const hour of hours) {
    for (const minute of minutes) {
      for (const second of seconds) {
        const candidate = new Date(base);
        candidate.setHours(hour, minute, second, 0);
        if (isAllowedWithRanges(candidate, options, ranges)) return candidate;
      }
    }
  }
  return undefined;
}

export function findFirstAllowedTime(
  base: Date,
  options: TimeConstraintOptions = {},
): Date | undefined {
  return findAllowedTime(
    base,
    options,
    parseSelectableRange(options.selectableRange),
  );
}
