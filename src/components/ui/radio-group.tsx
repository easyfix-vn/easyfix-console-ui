"use client";

import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import type React from "react";
import { RadioSelectionIndicator } from "./selection-indicators";
import { cn } from "@/lib/utils";

export type RadioGroupOrientation = "vertical" | "horizontal";
export type RadioGroupProps = RadioGroupPrimitive.Props & {
  orientation?: RadioGroupOrientation;
};

export function RadioGroup({
  className,
  orientation = "vertical",
  ...props
}: RadioGroupProps): React.ReactElement {
  return (
    <RadioGroupPrimitive
      className={cn(
        orientation === "horizontal"
          ? "flex flex-row flex-wrap items-center gap-x-4 gap-y-2"
          : "flex flex-col gap-3",
        className,
      )}
      data-slot="radio-group"
      {...props}
    />
  );
}

export function Radio({
  className,
  ...props
}: RadioPrimitive.Root.Props): React.ReactElement {
  return (
    <RadioPrimitive.Root
      className={cn(
        "relative inline-flex size-4.5 shrink-0 cursor-pointer items-center justify-center rounded-full border border-input bg-background not-dark:bg-clip-padding data-unchecked:not-data-disabled:not-aria-invalid:shadow-(--easy-shadow-surface) outline-none easy-interactive focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 focus-visible:ring-offset-background aria-invalid:border-destructive/36 focus-visible:aria-invalid:border-destructive/64 focus-visible:aria-invalid:ring-destructive/48 data-disabled:cursor-not-allowed data-disabled:opacity-64 sm:size-4 dark:data-unchecked:bg-input/32 dark:aria-invalid:ring-destructive/24",
        className,
      )}
      data-slot="radio"
      {...props}
    >
      <RadioSelectionIndicator slot="radio-indicator" />
    </RadioPrimitive.Root>
  );
}

export { RadioGroupPrimitive, RadioPrimitive, Radio as RadioGroupItem };
