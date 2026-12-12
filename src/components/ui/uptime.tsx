"use client";

import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactElement, type ReactNode } from "react";
import { useEasyT } from "@/i18n";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipPopup, TooltipPrimitive } from "./tooltip";

export type UptimeStatus = "operational" | "degraded" | "down" | "none";
export type UptimePeriod = { id: string; label: string; status: UptimeStatus; detail?: string };
export type UptimeProps = {
  periods: readonly UptimePeriod[];
  label: string;
  size?: "sm" | "default";
  showTooltip?: boolean;
  showLegend?: boolean;
  showRange?: boolean;
  selectedPeriodId?: string;
  onPeriodSelect?: (period: UptimePeriod) => void;
  renderTooltip?: (period: UptimePeriod) => ReactNode;
  className?: string;
};

const statuses: UptimeStatus[] = ["operational", "degraded", "down", "none"];

/** Oldest period first. The time-based availability metric belongs to the caller. */
export function Uptime({
  label, periods, size = "default", showTooltip = true, showLegend = false,
  showRange = false, selectedPeriodId, onPeriodSelect, renderTooltip, className,
}: UptimeProps): ReactElement {
  const t = useEasyT("zh-CN");
  const id = useId();
  const list = useRef<HTMLOListElement>(null);
  const [tooltip] = useState(() => TooltipPrimitive.createHandle<UptimePeriod>());
  const [focusId, setFocusId] = useState<string>();
  const tabStop = periods.some(period => period.id === focusId) ? focusId : periods[0]?.id;
  const interactive = showTooltip || Boolean(onPeriodSelect);

  function navigate(event: KeyboardEvent<HTMLElement>, index: number) {
    if (!["Home", "End", "ArrowLeft", "ArrowRight"].includes(event.key)) return;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    let next = 0;
    if (event.key === "End") next = periods.length - 1;
    if (event.key === "ArrowRight") next = index + (rtl ? -1 : 1);
    if (event.key === "ArrowLeft") next = index + (rtl ? 1 : -1);
    event.preventDefault();
    list.current?.children[Math.max(0, Math.min(periods.length - 1, next))]?.querySelector("button")?.focus();
  }

  if (!periods.length) {
    return <p role="status" className={cn("text-sm text-muted-foreground", className)}>{t("uptime.empty")}</p>;
  }

  return (
    <div data-slot="uptime" data-size={size} className={cn("w-full min-w-0", className)}
      style={{ "--easy-uptime-count": periods.length } as CSSProperties}>
      <ol ref={list} aria-label={label} className="easy-uptime-track" data-interactive={interactive || undefined}>
        {periods.map((period, index) => {
          const text = [period.label, t(`uptime.${period.status}`), period.detail].filter(Boolean).join(" · ");
          const bar = <span aria-hidden="true" data-status={period.status} className="easy-uptime-bar" />;
          const triggerId = `${id}-${period.id}`;
          const buttonProps = {
            type: "button" as const,
            tabIndex: tabStop === period.id ? 0 : -1,
            "aria-label": text,
            "aria-pressed": onPeriodSelect && selectedPeriodId !== undefined ? selectedPeriodId === period.id : undefined,
            className: "easy-uptime-trigger",
            onFocus: () => setFocusId(period.id),
            onKeyDown: (event: KeyboardEvent<HTMLElement>) => navigate(event, index),
            onClick: () => {
              if (showTooltip) tooltip.open(triggerId);
              onPeriodSelect?.(period);
            },
          };
          return (
            <li key={period.id} data-status={period.status}>
              {showTooltip ? (
                <TooltipPrimitive.Trigger {...buttonProps} id={triggerId} handle={tooltip} payload={period} delay={100} closeOnClick={false}>
                  {bar}
                </TooltipPrimitive.Trigger>
              ) : onPeriodSelect ? (
                <button {...buttonProps}>{bar}</button>
              ) : (
                <>{bar}<span className="sr-only">{text}</span></>
              )}
            </li>
          );
        })}
      </ol>
      {showRange && (
        <div data-slot="uptime-range" className="easy-uptime-range mt-1 text-xs text-muted-foreground">
          <span>{periods[0].label}</span>
          {periods.length > 1 && <span>{periods[periods.length - 1].label}</span>}
        </div>
      )}
      {showLegend && (
        <ul aria-label={t("uptime.legend")} className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          {statuses.map(status => (
            <li key={status} className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" data-status={status} className="easy-uptime-key" />
              {t(`uptime.${status}`)}
            </li>
          ))}
        </ul>
      )}
      {showTooltip && (
        <Tooltip handle={tooltip}>
          {({ payload }) => payload && (
            <TooltipPopup role="tooltip" className="max-w-72">
              {renderTooltip ? renderTooltip(payload) : (
                <div className="grid gap-1">
                  <strong>{payload.label}</strong>
                  <span className="flex items-center gap-1.5">
                    <span aria-hidden="true" data-status={payload.status} className="easy-uptime-key" />
                    {t(`uptime.${payload.status}`)}
                  </span>
                  {payload.detail && <span className="font-normal text-muted-foreground">{payload.detail}</span>}
                </div>
              )}
            </TooltipPopup>
          )}
        </Tooltip>
      )}
    </div>
  );
}
