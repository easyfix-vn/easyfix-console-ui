"use client";

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { CheckboxGroup as CheckboxGroupPrimitive } from "@base-ui/react/checkbox-group";
import type React from "react";
import { CheckboxSelectionIndicator } from "./selection-indicators";
import { cn } from "@/lib/utils";

export type CheckboxGroupOrientation = "vertical" | "horizontal";
export type CheckboxGroupProps = CheckboxGroupPrimitive.Props & {
  orientation?: CheckboxGroupOrientation;
};

export function CheckboxGroup({
  className,
  orientation = "vertical",
  ...props
}: CheckboxGroupProps): React.ReactElement {
  return (
    <CheckboxGroupPrimitive
      className={cn(
        orientation === "horizontal"
          ? "flex flex-row flex-wrap items-center gap-x-4 gap-y-2"
          : "flex flex-col items-start gap-3",
        className,
      )}
      {...props}
    />
  );
}

export function CheckboxGroupItem({
  className,
  ...props
}: CheckboxPrimitive.Root.Props): React.ReactElement {
  return (
    <CheckboxPrimitive.Root
      className={cn(
        "relative inline-flex size-4.5 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-input bg-background not-dark:bg-clip-padding data-unchecked:not-data-disabled:not-aria-invalid:shadow-(--easy-shadow-surface) outline-none easy-interactive focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 focus-visible:ring-offset-background aria-invalid:border-destructive/36 focus-visible:aria-invalid:border-destructive/64 focus-visible:aria-invalid:ring-destructive/48 data-disabled:cursor-not-allowed data-disabled:opacity-64 sm:size-4 dark:data-unchecked:bg-input/32 dark:aria-invalid:ring-destructive/24",
        className,
      )}
      data-slot="checkbox-group-item"
      {...props}
    >
      <CheckboxSelectionIndicator slot="checkbox-group-indicator" />
    </CheckboxPrimitive.Root>
  );
}

export {
  CheckboxGroupPrimitive,
  CheckboxPrimitive as CheckboxGroupItemPrimitive,
};
