"use client";

import { CheckIcon, XIcon } from "lucide-react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { useEasyT } from "@/i18n";

export type StepStatus = "upcoming" | "active" | "completed" | "error";

export type StepsProps = {
  variant?: "timeline" | "divided";
  marker?: "box" | "circle" | "number" | "dot";
  line?: "solid" | "dashed";
  background?: boolean;
  start?: number;
  current?: number;
  direction?: "horizontal" | "vertical";
  statuses?: StepStatus[];
  className?: string;
  children: React.ReactNode;
};

export type StepItemProps = {
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  status?: StepStatus;
  className?: string;
};

function resolveStatus(
  index: number,
  current: number,
  statuses?: StepStatus[],
  override?: StepStatus,
): StepStatus {
  if (override) return override;
  if (statuses?.[index]) return statuses[index];
  if (index < current) return "completed";
  if (index === current) return "active";
  return "upcoming";
}

const CIRCLE_STYLE: Record<StepStatus, string> = {
  active: "bg-primary text-primary-foreground",
  completed: "bg-primary text-primary-foreground",
  error: "bg-destructive text-white",
  upcoming: "bg-muted text-muted-foreground",
};

function Circle({
  status,
  index,
  icon,
}: {
  status: StepStatus;
  index: number;
  icon?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-all",
        CIRCLE_STYLE[status],
      )}
      aria-hidden="true"
      data-slot="step-marker"
    >
      {icon ??
        (status === "completed" ? (
          <CheckIcon className="size-4" />
        ) : status === "error" ? (
          <XIcon className="size-4" />
        ) : (
          <span>{index + 1}</span>
        ))}
    </div>
  );
}

export function Steps({
  current: explicitCurrent,
  variant,
  marker = "box",
  line = "solid",
  background = false,
  start = 1,
  direction = "horizontal",
  statuses,
  className,
  children,
}: StepsProps): React.ReactElement {
  const t = useEasyT("zh-CN");
  const current = explicitCurrent ?? 0;
  const items = React.Children.toArray(children).filter(React.isValidElement);
  const count = items.length;

  if (variant) {
    const first = Number.isFinite(start) ? Math.trunc(start) : 1;
    const timeline = variant === "timeline";
    const filledMarker = timeline && (marker === "box" || marker === "circle");
    return <ol start={first} data-slot="steps" data-variant={variant}
      className={cn("w-full min-w-0", !timeline && (background ? "space-y-2" : "divide-y divide-border"), className)}>
      {items.map((child, index) => {
        const step = child.props as StepItemProps;
        const status = step.status ?? statuses?.[index] ?? (explicitCurrent === undefined ? undefined : resolveStatus(index, current));
        const highlighted = status === "active" || status === "completed";
        return <li key={child.key ?? index} data-slot="step-item" data-status={status}
          aria-current={status === "active" ? "step" : undefined}
          className={cn("flex min-w-0 items-stretch gap-3", !timeline && "py-3", !timeline && background && "rounded-lg bg-muted/60 px-3", step.className)}>
          <div aria-hidden="true" className="flex w-7 shrink-0 flex-col items-center">
            <span data-slot="step-marker" className={cn("flex size-7 shrink-0 items-center justify-center text-xs font-semibold tabular-nums [&_svg]:size-4",
              timeline && marker === "box" && "rounded-md bg-muted", timeline && marker === "circle" && "rounded-full bg-muted",
              highlighted && (filledMarker ? "bg-primary text-primary-foreground" : "text-(color:--primary)"),
              status === "error" && "text-destructive")}>
              {step.icon ?? (timeline && marker === "dot" ? <span className="size-2 rounded-full bg-current" /> : first + index)}
            </span>
            {timeline && index < count - 1 && <span className={cn("my-1 min-h-2 flex-1 border-s", status === "completed" ? "border-primary" : "border-border", line === "dashed" && "border-dashed")} />}
          </div>
          <div className={cn("min-w-0 flex-1 pt-1", timeline && index < count - 1 && "pb-4")}>
            <div className={cn("wrap-anywhere text-sm leading-5", status === "active" ? "font-semibold" : "font-medium")}>{step.title}</div>
            {status && <span className="sr-only">{t("steps." + status)}</span>}
            {step.description != null && <div className="mt-1 wrap-anywhere text-sm leading-5 text-muted-foreground">{step.description}</div>}
          </div>
        </li>;
      })}
    </ol>;
  }

  if (direction === "vertical") {
    return (
      <ol className={cn("flex w-full flex-col", className)} data-slot="steps">
        {items.map((child, i) => {
          const props = child.props as StepItemProps;
          const status = resolveStatus(i, current, statuses, props.status);
          const isLast = i === count - 1;
          return (
            <li
              key={child.key ?? i}
              className={cn("flex gap-3", props.className)}
              aria-current={status === "active" ? "step" : undefined}
              data-slot="step-item"
              data-status={status}
            >
              <div className="flex flex-col items-center">
                <Circle status={status} index={i} icon={props.icon} />
                {!isLast && (
                  <div
                    className={cn(
                      "mt-1.5 w-0.5 flex-1 rounded-full transition-colors",
                      status === "completed" ? "bg-primary" : "bg-border",
                    )}
                    aria-hidden
                  />
                )}
              </div>
              <div className={cn("flex flex-col gap-0.5 pt-1", !isLast && "pb-4")}>
                <span
                  className={cn(
                    "text-sm leading-tight",
                    status === "active" ? "font-semibold" : "font-medium",
                    status === "upcoming"
                      ? "text-muted-foreground"
                      : "text-foreground",
                  )}
                >
                  {props.title}
                  <span className="sr-only">{t("steps." + status)}</span>
                </span>
                {props.description && (
                  <span className="text-xs text-muted-foreground">
                    {props.description}
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    );
  }

  return (
    <ol className={cn("flex w-full", className)} data-slot="steps">
      {items.map((child, i) => {
        const props = child.props as StepItemProps;
        const status = resolveStatus(i, current, statuses, props.status);
        const isLast = i === count - 1;
        return (
          <li
            key={child.key ?? i}
            aria-current={status === "active" ? "step" : undefined}
            className={cn("flex min-w-0 items-start", isLast ? "shrink-0" : "flex-1", props.className)}
            data-slot="step-item"
            data-status={status}
          >
            <div className="flex shrink-0 flex-col items-center gap-2">
              <Circle status={status} index={i} icon={props.icon} />
              <div className="flex max-w-[120px] flex-col items-center gap-0.5 text-center">
                <span
                  className={cn(
                    "text-sm leading-tight",
                    status === "active" ? "font-semibold" : "font-medium",
                    status === "upcoming"
                      ? "text-muted-foreground"
                      : "text-foreground",
                  )}
                >
                  {props.title}
                  <span className="sr-only">{t("steps." + status)}</span>
                </span>
                {props.description && (
                  <span className="text-xs leading-snug text-muted-foreground">
                    {props.description}
                  </span>
                )}
              </div>
            </div>
            {!isLast && (
              <div className="mt-4 flex flex-1 items-center px-3">
                <div
                  className={cn(
                    "h-0.5 w-full rounded-full transition-colors",
                    status === "completed" ? "bg-primary" : "bg-border",
                  )}
                  aria-hidden
                />
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

// Steps reads these props from its children before rendering each step.
export const StepItem: (props: StepItemProps) => React.ReactElement = () => <></>;
