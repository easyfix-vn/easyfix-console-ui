import { forwardRef } from "react";
import type { LucideProps } from "lucide-react";
import { useEasyT } from "@/i18n";
import { cn } from "@/lib/utils";

export type SpinnerProps = LucideProps;

/** Indeterminate activity. Use aria-hidden when adjacent text announces the status. */
export const Spinner = forwardRef<SVGSVGElement, SpinnerProps>(function Spinner({
  size = 16,
  strokeWidth = 1.5,
  absoluteStrokeWidth,
  stroke,
  className,
  children,
  "aria-hidden": hidden,
  "aria-label": label,
  "aria-labelledby": labelledBy,
  ...props
}, ref) {
  const t = useEasyT("en-US");
  const decorative = hidden === true || hidden === "true";
  const vectorEffect = absoluteStrokeWidth ? "non-scaling-stroke" : undefined;

  return (
    <svg
      ref={ref} viewBox="0 0 16 16" width={size} height={size} fill="none"
      strokeWidth={strokeWidth} className={cn("shrink-0", className)}
      data-slot="spinner" focusable="false" role={decorative ? undefined : "status"}
      aria-hidden={hidden} aria-label={label ?? (decorative || labelledBy ? undefined : t("spinner.loading"))}
      aria-labelledby={labelledBy} {...props}
    >
      <circle cx="8" cy="8" r="6.1667" className="ef-spinner-track" vectorEffect={vectorEffect} />
      <g className="ef-spinner-rotation">
        <g className="ef-spinner-sweep">
          <circle
            cx="8" cy="8" r="6.1667" pathLength="100" strokeDasharray="32 100"
            stroke={stroke ?? "var(--spinner-arc, currentColor)"} strokeLinecap="round"
            className="ef-spinner-arc" vectorEffect={vectorEffect}
          />
        </g>
      </g>
      {children}
    </svg>
  );
});
