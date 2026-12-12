"use client";

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { CheckboxGroup as CheckboxGroupPrimitive } from "@base-ui/react/checkbox-group";
import type React from "react";
import { CheckboxSelectionIndicator } from "./selection-indicators";
import { cn } from "@/lib/utils";

export function CheckboxCards({
  className,
  ...props
}: CheckboxGroupPrimitive.Props): React.ReactElement {
  return (
    <CheckboxGroupPrimitive
      className={cn("grid gap-3 sm:grid-cols-2", className)}
      data-slot="checkbox-cards"
      {...props}
    />
  );
}

export type CheckboxCardItemProps = CheckboxPrimitive.Root.Props & {
  title?: React.ReactNode;
  description?: React.ReactNode;
};

export function CheckboxCardItem({
  className,
  title,
  description,
  children,
  ...props
}: CheckboxCardItemProps): React.ReactElement {
  return (
    <CheckboxPrimitive.Root
      className={cn(
        "relative flex cursor-pointer items-start gap-3 rounded-lg border p-4 outline-none easy-interactive data-unchecked:not-data-disabled:hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background data-checked:border-primary data-checked:bg-primary/4 data-indeterminate:border-primary data-indeterminate:bg-primary/4 data-disabled:cursor-not-allowed data-disabled:opacity-64",
        className,
      )}
      data-slot="checkbox-card-item"
      {...props}
    >
      <span aria-hidden="true" className="relative mt-0.5 size-4.5 shrink-0 rounded-sm border border-input bg-background in-data-unchecked:shadow-(--easy-shadow-surface) sm:size-4">
        <CheckboxSelectionIndicator keepMounted slot="checkbox-card-indicator" />
      </span>
      <div className="flex-1 min-w-0">
        {title && (
          <div className="font-medium text-sm leading-tight">{title}</div>
        )}
        {description && (
          <div className="mt-0.5 text-xs text-muted-foreground">{description}</div>
        )}
        {children}
      </div>
    </CheckboxPrimitive.Root>
  );
}
