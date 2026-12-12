import type { AriaAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type EasyPageContainerProps = Pick<AriaAttributes, "aria-labelledby" | "aria-label"> & {
  children: ReactNode;
  className?: string;
  header?: ReactNode;
  footer?: ReactNode;
  contentClassName?: string;
};

export function EasyPageContainer({
  children,
  className,
  header,
  footer,
  contentClassName,
  ...ariaProps
}: EasyPageContainerProps): React.ReactElement {
  return (
    <section {...ariaProps} data-slot="easy-page-container" className={cn("w-full min-w-0 space-y-[var(--easy-page-gap,1.5rem)]", className)}>
      {header && <div data-slot="easy-page-header">{header}</div>}
      <div data-slot="easy-page-container-body" className={cn("min-w-0 space-y-[var(--easy-page-gap,1.5rem)]", contentClassName)}>{children}</div>
      {footer && <div data-slot="easy-page-footer">{footer}</div>}
    </section>
  );
}
