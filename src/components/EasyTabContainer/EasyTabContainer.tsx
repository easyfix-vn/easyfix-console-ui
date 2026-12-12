"use client";

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import type React from "react";
import { ScrollArea } from "../ui/scroll-area";
import { cn } from "@/lib/utils";
import { hasSlotContent } from "@/lib/has-slot-content";

export type EasyTabsVariant = "default" | "underline" | "navigation";

export type EasyTabItem = {
  value: string;
  label: React.ReactNode;
  content: React.ReactNode;
  disabled?: boolean;
};

export function EasyTabs({
  className,
  ...props
}: TabsPrimitive.Root.Props): React.ReactElement {
  return (
    <TabsPrimitive.Root
      className={cn(
        "flex flex-col gap-2 data-[orientation=vertical]:flex-row",
        className,
      )}
      data-slot="easy-tabs"
      {...props}
    />
  );
}

export function EasyTabsList({
  variant = "default",
  className,
  children,
  ...props
}: TabsPrimitive.List.Props & {
  variant?: EasyTabsVariant;
}): React.ReactElement {
  return (
    <TabsPrimitive.List
      className={cn(
        "relative z-0 flex items-center text-muted-foreground",
        "data-[orientation=vertical]:flex-col",
        variant === "default" &&
          "w-fit justify-center gap-x-0.5 rounded-lg bg-muted p-0.5 text-muted-foreground/72",
        variant === "underline" &&
          "w-fit justify-center gap-x-0.5 data-[orientation=vertical]:px-1 data-[orientation=horizontal]:py-1 *:data-[slot=easy-tabs-tab]:hover:bg-accent",
        variant === "navigation" &&
          "w-full justify-start gap-x-1 border-b border-border pb-0 *:data-[slot=easy-tabs-tab]:min-h-11 *:data-[slot=easy-tabs-tab]:px-4",
        className,
      )}
      data-slot="easy-tabs-list"
      {...props}
    >
      {children}
      <TabsPrimitive.Indicator
        className={cn(
          "absolute bottom-0 left-0 h-(--active-tab-height) w-(--active-tab-width) translate-x-(--active-tab-left) -translate-y-(--active-tab-bottom) transition-[width,translate] duration-200 ease-in-out motion-reduce:transition-none",
          (variant === "underline" || variant === "navigation")
            ? "z-10 bg-primary data-[orientation=horizontal]:h-0.5 data-[orientation=vertical]:w-0.5 data-[orientation=vertical]:-translate-x-px data-[orientation=horizontal]:translate-y-0"
            : "-z-1 rounded-md bg-background shadow-(--easy-shadow-surface) dark:bg-input",
        )}
        data-slot="easy-tab-indicator"
      />
    </TabsPrimitive.List>
  );
}

export function EasyTabsTrigger({
  className,
  ...props
}: TabsPrimitive.Tab.Props): React.ReactElement {
  return (
    <TabsPrimitive.Tab
      className={cn(
        "relative flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-transparent px-[calc(--spacing(2.5)-1px)] font-medium text-base outline-none easy-interactive hover:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary data-disabled:pointer-events-none data-[orientation=vertical]:w-full data-[orientation=vertical]:justify-start data-active:text-primary data-active:hover:text-primary data-disabled:opacity-64 sm:h-8 sm:text-sm [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:-mx-0.5 [&_svg]:shrink-0",
        className,
      )}
      data-slot="easy-tabs-tab"
      {...props}
    />
  );
}

export function EasyTabsContent({
  className,
  ...props
}: TabsPrimitive.Panel.Props): React.ReactElement {
  return (
    <TabsPrimitive.Panel
      className={cn("flex-1 outline-none", className)}
      data-slot="easy-tabs-content"
      {...props}
    />
  );
}

export type EasyTabContainerProps = Omit<
  TabsPrimitive.Root.Props,
  "children"
> & {
  items: EasyTabItem[];
  variant?: EasyTabsVariant;
  listClassName?: string;
  /** 页签共用的操作，位于 tablist 外。 */
  listActions?: React.ReactNode;
  contentClassName?: string;
};

export function EasyTabContainer({
  items,
  variant,
  listClassName,
  listActions,
  contentClassName,
  ...props
}: EasyTabContainerProps): React.ReactElement {
  const hasActions = hasSlotContent(listActions);
  const scrollNavigation = variant === "navigation" && props.orientation !== "vertical";
  const list = (
    <EasyTabsList
      aria-label={props["aria-label"]}
      aria-labelledby={props["aria-labelledby"]}
      className={cn((hasActions || scrollNavigation) && variant === "navigation" && "border-0", listClassName)}
      variant={variant}
    >
      {items.map((item) => (
        <EasyTabsTrigger disabled={item.disabled} key={item.value} value={item.value}>
          {item.label}
        </EasyTabsTrigger>
      ))}
    </EasyTabsList>
  );

  return (
    <EasyTabs data-variant={variant} {...props}>
      {hasActions || scrollNavigation ? (
        <div data-slot="easy-tabs-navigation"
          className={cn("flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1", variant === "navigation" && "border-b border-border",
            props.orientation === "vertical" && "flex-col items-stretch")}>
          <div className={cn("min-w-0 max-w-full", props.orientation !== "vertical" && "flex-[1_1_14rem]")}>
            {scrollNavigation ? <ScrollArea orientation="horizontal" viewportProps={{ tabIndex: -1 }}>{list}</ScrollArea> : list}
          </div>
          {hasActions && <div data-slot="easy-tab-page-actions" className="ms-auto flex max-w-full flex-wrap items-center gap-2 py-1">
            {listActions}
          </div>}
        </div>
      ) : list}
      {items.map((item) => (
        <EasyTabsContent
          className={contentClassName}
          key={item.value}
          value={item.value}
        >
          {item.content}
        </EasyTabsContent>
      ))}
    </EasyTabs>
  );
}

export { TabsPrimitive as EasyTabsPrimitive };
