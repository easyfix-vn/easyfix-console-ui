import { isValidOpeningRange, type OpeningHoursRange } from "../EasyOpeningHours/opening-hours";

export type HolidayScheduleItem = {
  date: string;
  end_date?: string;
  name: string;
  closed: boolean;
  ranges?: OpeningHoursRange[];
};
export interface HolidayScheduleValue {
  version: 1;
  items: HolidayScheduleItem[];
}
export type HolidayScheduleValidationError = {
  index: number;
  field: "date" | "end_date" | "ranges";
};

export function validateHolidaySchedule(value: HolidayScheduleValue): HolidayScheduleValidationError[] {
  const errors: HolidayScheduleValidationError[] = [];
  value.items.forEach((item, index) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(item.date)) errors.push({ index, field: "date" });
    if (item.end_date && item.date && item.end_date < item.date) errors.push({ index, field: "end_date" });
    if (!item.closed && (!item.ranges?.length || item.ranges.some((range) => !isValidOpeningRange(range)))) {
      errors.push({ index, field: "ranges" });
    }
  });
  return errors;
}
