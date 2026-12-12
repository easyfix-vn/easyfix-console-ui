import { toZonedCalendarDate } from "../../lib/date-time-zone";
import type { DatePickerPanelProps } from "./date-picker-panel";
import { lazyPanel } from "./lazy-panel";

export type { DatePickerType, DisabledDate } from "./date-picker-panel";

const LazyDatePickerPanel = lazyPanel<DatePickerPanelProps>(
  async () => (await import("./date-picker-panel")).DatePickerPanel,
  "grid h-64 w-56 max-w-full place-items-center",
);

// The popup portal mounts this wrapper only on open. Closed pickers need neither
// today's zoned date nor a converted initial month on every parent update.
export function DatePickerPanel({
  defaultValue,
  timeZone,
  ...props
}: Omit<DatePickerPanelProps, "today" | "defaultMonth"> & {
  defaultValue?: Date;
  timeZone: string;
}) {
  return (
    <LazyDatePickerPanel
      {...props}
      defaultMonth={props.selectedDate ?? props.selectedRange?.from ?? toZonedCalendarDate(defaultValue, timeZone)}
      today={toZonedCalendarDate(new Date(), timeZone)}
    />
  );
}
