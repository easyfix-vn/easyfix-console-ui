"use client";

import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { XIcon } from "lucide-react";
import * as React from "react";
import { useEasyT } from "@/i18n";
import { cn } from "@/lib/utils";

const Popover: typeof PopoverPrimitive.Root = PopoverPrimitive.Root;

export function PopoverTrigger({
  className,
  children,
  render,
  asChild,
  ...props
}: PopoverPrimitive.Trigger.Props & {
  asChild?: boolean;
}): React.ReactElement {
  const childRender =
    asChild && React.isValidElement(children) ? children : render;

  return (
    <PopoverPrimitive.Trigger
      className={className}
      data-slot="popover-trigger"
      render={childRender}
      {...props}
    >
      {asChild ? undefined : children}
    </PopoverPrimitive.Trigger>
  );
}

export function PopoverPopup({
  children,
  className,
  side = "bottom",
  align = "center",
  sideOffset = 4,
  alignOffset = 0,
  tooltipStyle = false,
  anchor,
  portalProps,
  viewportClassName,
  ...props
}: PopoverPrimitive.Popup.Props & {
  portalProps?: PopoverPrimitive.Portal.Props;
  side?: PopoverPrimitive.Positioner.Props["side"];
  align?: PopoverPrimitive.Positioner.Props["align"];
  sideOffset?: PopoverPrimitive.Positioner.Props["sideOffset"];
  alignOffset?: PopoverPrimitive.Positioner.Props["alignOffset"];
  tooltipStyle?: boolean;
  anchor?: PopoverPrimitive.Positioner.Props["anchor"];
  viewportClassName?: string;
}): React.ReactElement {
  // Size the idle positioner from the popup (including explicit or anchor-relative widths).
  // Base UI's measured sizes and absolute anchoring apply while switching trigger content.
  return (
    <PopoverPrimitive.Portal {...portalProps}>
      <PopoverPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        className="z-50 w-max max-w-(--available-width) has-[[data-slot=popover-viewport][data-transitioning]]:h-(--positioner-height) has-[[data-slot=popover-viewport][data-transitioning]]:w-(--positioner-width) transition-[top,left,right,bottom,transform] data-instant:transition-none motion-reduce:transition-none motion-reduce:duration-0"
        data-slot="popover-positioner"
        side={side}
        sideOffset={sideOffset}
      >
        <PopoverPrimitive.Popup
          className={state => cn(
            "relative not-has-[[data-slot=popover-viewport][data-transitioning]]:relative! flex max-w-full wrap-anywhere h-(--popup-height,auto) w-(--popup-width,auto) origin-(--transform-origin) rounded-lg border bg-popover not-dark:bg-clip-padding text-sm text-popover-foreground shadow-(--easy-shadow-popup) outline-none transition-[width,height,scale,opacity] motion-reduce:transition-none motion-reduce:duration-0 data-ending-style:scale-98 data-ending-style:opacity-0 data-starting-style:scale-98 data-starting-style:opacity-0",
            tooltipStyle &&
              "w-fit text-balance text-xs",
            typeof className === "function" ? className(state) : className,
          )}
          data-slot="popover-popup"
          {...props}
        >
          <PopoverPrimitive.Viewport
            className={cn(
              "relative size-full min-w-0 max-w-full max-h-(--available-height) overflow-clip px-(--viewport-inline-padding) py-4 [--viewport-inline-padding:--spacing(4)] has-data-[slot=calendar]:p-2 data-instant:transition-none motion-reduce:transition-none motion-reduce:duration-0 **:data-current:data-ending-style:opacity-0 **:data-current:data-starting-style:opacity-0 **:data-previous:data-ending-style:opacity-0 **:data-previous:data-starting-style:opacity-0 **:data-current:w-[calc(var(--popup-width)-2*var(--viewport-inline-padding)-2px)] **:data-previous:w-[calc(var(--popup-width)-2*var(--viewport-inline-padding)-2px)] **:data-current:opacity-100 **:data-previous:opacity-100 **:data-current:transition-opacity **:data-previous:transition-opacity motion-reduce:**:data-current:transition-none motion-reduce:**:data-previous:transition-none",
              tooltipStyle
                ? "py-1 [--viewport-inline-padding:--spacing(2)]"
                : "not-data-transitioning:overflow-y-auto",
              viewportClassName,
            )}
            data-slot="popover-viewport"
          >
            {children}
          </PopoverPrimitive.Viewport>
        </PopoverPrimitive.Popup>
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  );
}

export function PopoverClose({
  "aria-label": ariaLabel,
  children,
  className,
  ...props
}: PopoverPrimitive.Close.Props): React.ReactElement {
  const t = useEasyT();
  return (
    <PopoverPrimitive.Close
      aria-label={ariaLabel ?? (children == null ? t("actions.close") : undefined)}
      className={cn(
        "inline-flex size-7 shrink-0 items-center justify-center rounded-md border border-transparent text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-64 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
        className,
      )}
      data-slot="popover-close"
      {...props}
    >
      {children ?? <XIcon aria-hidden="true" />}
    </PopoverPrimitive.Close>
  );
}

export function PopoverTitle({
  className,
  ...props
}: PopoverPrimitive.Title.Props): React.ReactElement {
  return (
    <PopoverPrimitive.Title
      className={cn("text-sm font-semibold leading-5", className)}
      data-slot="popover-title"
      {...props}
    />
  );
}

export function PopoverDescription({
  className,
  ...props
}: PopoverPrimitive.Description.Props): React.ReactElement {
  return (
    <PopoverPrimitive.Description
      className={cn(
        "[&:not(:first-child)]:mt-1 text-muted-foreground text-sm leading-5",
        className,
      )}
      data-slot="popover-description"
      {...props}
    />
  );
}

export { Popover, PopoverPrimitive, PopoverPopup as PopoverContent };
