export type OpeningHoursRange = { open: string; close: string };
export type OpeningHoursRule = { days: number[]; ranges: OpeningHoursRange[] };
export interface OpeningHoursValue {
  version: 1;
  weekly: OpeningHoursRule[];
}

export interface OpeningHoursValidationResult {
  valid: boolean;
  dayConflicts: number[];
  rangeErrors: { ruleIndex: number; rangeIndex: number }[];
}

export function isValidTimeText(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export function isValidOpeningRange(range: OpeningHoursRange): boolean {
  return isValidTimeText(range.open) && isValidTimeText(range.close) && range.open < range.close;
}

export function validateOpeningHours(value: OpeningHoursValue): OpeningHoursValidationResult {
  const seen = new Map<number, number>();
  const conflicts = new Set<number>();
  const rangeErrors: { ruleIndex: number; rangeIndex: number }[] = [];

  value.weekly.forEach((rule, ruleIndex) => {
    rule.days.forEach((day) => {
      if (day < 1 || day > 7) conflicts.add(day);
      if (seen.has(day)) conflicts.add(day);
      seen.set(day, ruleIndex);
    });
    rule.ranges.forEach((range, rangeIndex) => {
      if (!isValidOpeningRange(range)) rangeErrors.push({ ruleIndex, rangeIndex });
    });
  });

  return {
    valid: conflicts.size === 0 && rangeErrors.length === 0,
    dayConflicts: [...conflicts].sort((a, b) => a - b),
    rangeErrors,
  };
}

export function formatRanges(ranges: OpeningHoursRange[]): string {
  return ranges.map((range) => `${range.open}-${range.close}`).join(" / ");
}
