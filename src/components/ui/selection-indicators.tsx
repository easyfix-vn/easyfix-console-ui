"use client";

import { Checkbox } from "@base-ui/react/checkbox";
import { Radio } from "@base-ui/react/radio";

const fill = "absolute -inset-px flex items-center justify-center bg-primary data-unchecked:hidden";

type IndicatorProps = { slot: string; keepMounted?: boolean };

export function RadioSelectionIndicator({ slot, keepMounted }: IndicatorProps) {
  return (
    <Radio.Indicator
      aria-hidden="true"
      className={`${fill} rounded-full`}
      data-slot={slot}
      keepMounted={keepMounted}
    >
      <span className="size-2 rounded-full bg-primary-foreground sm:size-1.5" />
    </Radio.Indicator>
  );
}

export function CheckboxSelectionIndicator({ slot, keepMounted }: IndicatorProps) {
  return (
    <Checkbox.Indicator
      aria-hidden="true"
      className={`${fill} rounded-[inherit] text-primary-foreground`}
      data-slot={slot}
      keepMounted={keepMounted}
      render={(props, { indeterminate }) => {
        const path = indeterminate ? "M5.252 12h13.496" : "M5.252 12.7 10.2 18.63 18.748 5.37";
        return (
          <span {...props}>
            <svg aria-hidden="true" className="size-3.5 sm:size-3" fill="none" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
              <path d={path} stroke="currentColor" strokeWidth="3" />
            </svg>
          </span>
        );
      }}
    />
  );
}
