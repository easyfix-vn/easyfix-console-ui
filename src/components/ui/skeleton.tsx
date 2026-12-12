import type React from "react";
import { cn } from "@/lib/utils";

export function Skeleton({
  className,
  ...props
}: React.ComponentProps<"div">): React.ReactElement {
  return (
    <div
      className={cn("easy-skeleton rounded-sm", className)}
      aria-hidden={props.children == null && !props["aria-label"] && !props["aria-labelledby"] ? true : undefined}
      data-slot="skeleton"
      {...props}
    />
  );
}
