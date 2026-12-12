"use client";

import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area";
import { forwardRef, type HTMLAttributes, type Ref } from "react";
import { cn } from "@/lib/utils";

export type ScrollAreaProps = ScrollAreaPrimitive.Root.Props & {
  orientation?: "horizontal" | "vertical" | "both";
  scrollFade?: boolean;
  scrollbarGutter?: boolean;
  viewportRef?: Ref<HTMLDivElement>;
  viewportProps?: Omit<HTMLAttributes<HTMLDivElement>, "children">;
};

export const ScrollArea = forwardRef<HTMLDivElement, ScrollAreaProps>(function ScrollArea({
  className, children, orientation = "both", scrollFade = false, scrollbarGutter = false,
  viewportRef, viewportProps, ...props
}, ref) {
  const horizontal = orientation !== "vertical";
  const vertical = orientation !== "horizontal";
  return (
    <ScrollAreaPrimitive.Root ref={ref} data-slot="scroll-area" className={cn("min-h-0 min-w-0", className)} {...props}>
      <ScrollAreaPrimitive.Viewport
        {...viewportProps}
        ref={viewportRef}
        data-slot="scroll-area-viewport"
        style={{ overflowX: horizontal ? "auto" : "hidden", overflowY: vertical ? "auto" : "hidden", ...viewportProps?.style }}
        className={cn(
          "h-full max-h-[inherit] max-w-full rounded-[inherit] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring data-has-overflow-y:overscroll-y-contain data-has-overflow-x:overscroll-x-contain",
          scrollFade && "mask-t-from-[calc(100%-min(var(--fade-size),var(--scroll-area-overflow-y-start)))] mask-b-from-[calc(100%-min(var(--fade-size),var(--scroll-area-overflow-y-end)))] mask-l-from-[calc(100%-min(var(--fade-size),var(--scroll-area-overflow-x-start)))] mask-r-from-[calc(100%-min(var(--fade-size),var(--scroll-area-overflow-x-end)))] [--fade-size:1.5rem]",
          scrollbarGutter && "data-has-overflow-y:pe-3 data-has-overflow-x:pb-3",
          viewportProps?.className,
        )}
      >
        <ScrollAreaPrimitive.Content data-slot="scroll-area-content" style={horizontal ? undefined : { minWidth: 0 }}>
          {children}
        </ScrollAreaPrimitive.Content>
      </ScrollAreaPrimitive.Viewport>
      {vertical && <ScrollBar orientation="vertical" />}
      {horizontal && <ScrollBar orientation="horizontal" />}
      {horizontal && vertical && <ScrollAreaPrimitive.Corner data-slot="scroll-area-corner" />}
    </ScrollAreaPrimitive.Root>
  );
});

export function ScrollBar({ className, orientation = "vertical", ...props }: ScrollAreaPrimitive.Scrollbar.Props) {
  return (
    <ScrollAreaPrimitive.Scrollbar
      className={cn("easy-scrollbar", className)}
      data-slot="scroll-area-scrollbar" orientation={orientation} {...props}
    >
      <ScrollAreaPrimitive.Thumb data-slot="scroll-area-thumb" className="easy-scrollbar-thumb" />
    </ScrollAreaPrimitive.Scrollbar>
  );
}

export { ScrollAreaPrimitive };
