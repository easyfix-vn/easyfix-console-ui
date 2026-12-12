"use client";

import { HaloEffect } from "../Halo/HaloSurface";
import { Toast } from "@base-ui/react/toast";
import {
  CircleAlertIcon,
  CircleCheckIcon,
  BellIcon,
  XIcon,
  InfoIcon,
  TriangleAlertIcon,
} from "lucide-react";
import { useMemo } from "react";
import type React from "react";
import { cn } from "@/lib/utils";
import { useEasyT } from "@/i18n";
import { Spinner } from "./spinner";
import { buttonVariants } from "./button-variants";
import { anchoredToastManager, rawToastManager, type ToastMessageType, type ToastPosition } from "./toast-manager";

const TOAST_ICONS = {
  error: CircleAlertIcon,
  halo: BellIcon,
  info: InfoIcon,
  loading: Spinner,
  success: CircleCheckIcon,
  warning: TriangleAlertIcon,
} as const satisfies Record<ToastMessageType, React.ElementType>;

type SwipeDirection = "up" | "down" | "left" | "right";

function getSwipeDirection(position: ToastPosition): SwipeDirection[] {
  const verticalDirection: SwipeDirection = position.startsWith("top")
    ? "up"
    : "down";

  if (position.includes("center")) {
    return [verticalDirection];
  }

  if (position.includes("left")) {
    return ["left", verticalDirection];
  }

  return ["right", verticalDirection];
}

function upsertReplayClassName(toast: {
  type?: string;
  updateKey?: number;
}): string | undefined {
  const k = toast.updateKey ?? 0;
  if (k <= 0) return undefined;
  const isEven = k % 2 === 0;
  if (toast.type === "error") {
    return isEven ? "animate-toast-error-even" : "animate-toast-error-odd";
  }
  return isEven ? "animate-toast-success-even" : "animate-toast-success-odd";
}

function getToastPosition(
  toast: { data?: unknown },
  defaultPosition: ToastPosition,
): ToastPosition {
  const data = toast.data as { position?: ToastPosition } | null | undefined;
  return data?.position ?? defaultPosition;
}

function toastIconClass(type: string | undefined): string {
  switch (type) {
    case "success":
      return "text-success";
    case "error":
      return "text-destructive";
    case "warning":
      return "text-warning";
    case "info":
      return "text-info";
    case "halo":
      return "text-(color:--primary)";
    case "loading":
      return "text-muted-foreground";
    default:
      return "";
  }
}

function toastTitleClass(type: string | undefined): string {
  switch (type) {
    case "success":
      return "text-success-foreground";
    case "error":
      return "text-destructive-foreground dark:text-destructive";
    case "warning":
      return "text-warning-foreground";
    case "info":
      return "text-info-foreground";
    case "loading":
      return "text-muted-foreground";
    default:
      return "text-card-foreground";
  }
}

function ToastDismiss({ halo }: { halo: boolean }) {
  const t = useEasyT("zh-CN");
  return <Toast.Close
    aria-label={t("actions.close")}
    className={cn(buttonVariants({ size: "icon-xs", variant: "ghost" }), "ms-auto self-start")}
    data-slot={halo ? "halo-toast-close" : "toast-close"}
  ><XIcon aria-hidden="true" /></Toast.Close>;
}

function Toasts({
  position: defaultPosition,
  portalProps,
}: {
  position: ToastPosition;
  portalProps?: React.ComponentProps<typeof Toast.Portal>;
}): React.ReactElement {
  const { toasts } = Toast.useToastManager();
  const t = useEasyT("en-US");

  const grouped = useMemo(() => {
    const map = new Map<ToastPosition, typeof toasts>();
    map.set(defaultPosition, []);
    for (const toast of toasts) {
      const pos = getToastPosition(toast, defaultPosition);
      let arr = map.get(pos);
      if (!arr) {
        arr = [];
        map.set(pos, arr);
      }
      arr.push(toast);
    }
    return map;
  }, [toasts, defaultPosition]);

  return (
    <>
      {[...grouped.entries()].map(([position, groupToasts]) => {
        const swipeDirection = getSwipeDirection(position);
        return (
          <Toast.Portal key={position} data-slot="toast-portal" {...portalProps}>
            <Toast.Viewport
              className={cn(
                "fixed z-60 mx-auto flex w-[calc(100%-var(--toast-inset)*2)] max-w-90 [--toast-inset:--spacing(4)] sm:[--toast-inset:--spacing(8)]",
                "data-[position*=top]:top-(--toast-inset)",
                "data-[position*=bottom]:bottom-(--toast-inset)",
                "data-[position*=left]:left-(--toast-inset)",
                "data-[position*=right]:right-(--toast-inset)",
                "data-[position*=center]:left-1/2 data-[position*=center]:-translate-x-1/2",
              )}
              aria-label={t("toast.notifications")}
              data-position={position}
              data-slot="toast-viewport"
            >
              {groupToasts.map((toast) => {
                const Icon = toast.type
                  ? TOAST_ICONS[toast.type as keyof typeof TOAST_ICONS]
                  : null;

                return (
                  <Toast.Root
                    key={toast.id}
                    className={cn(
                      "absolute z-[calc(9999-var(--toast-index))] h-(--toast-calc-height) w-full select-none rounded-lg border border-border bg-card not-dark:bg-clip-padding text-card-foreground shadow-(--easy-shadow-popup) [transition:transform_.5s_cubic-bezier(.22,1,.36,1),opacity_.5s,height_.15s] motion-reduce:transition-none data-expanded:bg-card dark:data-expanded:bg-card",
                      "data-[position*=right]:right-0 data-[position*=right]:left-auto",
                      "data-[position*=left]:right-auto data-[position*=left]:left-0",
                      "data-[position*=center]:right-0 data-[position*=center]:left-0",
                      "data-[position*=top]:top-0 data-[position*=top]:bottom-auto data-[position*=top]:origin-[50%_calc(50%-50%*min(var(--toast-index,0),1))]",
                      "data-[position*=bottom]:top-auto data-[position*=bottom]:bottom-0 data-[position*=bottom]:origin-[50%_calc(50%+50%*min(var(--toast-index,0),1))]",
                      "after:absolute after:left-0 after:h-[calc(var(--toast-gap)+1px)] after:w-full",
                      "data-[position*=top]:after:top-full",
                      "data-[position*=bottom]:after:bottom-full",
                      "[--toast-calc-height:var(--toast-frontmost-height,var(--toast-height))] [--toast-gap:--spacing(3)] [--toast-peek:--spacing(3)] [--toast-scale:calc(max(0,1-(var(--toast-index)*.1)))] [--toast-shrink:calc(1-var(--toast-scale))]",
                      "data-[position*=top]:[--toast-calc-offset-y:calc(var(--toast-offset-y)+var(--toast-index)*var(--toast-gap)+var(--toast-swipe-movement-y))]",
                      "data-[position*=bottom]:[--toast-calc-offset-y:calc(var(--toast-offset-y)*-1+var(--toast-index)*var(--toast-gap)*-1+var(--toast-swipe-movement-y))]",
                      "data-[position*=top]:transform-[translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)+(var(--toast-index)*var(--toast-peek))+(var(--toast-shrink)*var(--toast-calc-height))))_scale(var(--toast-scale))]",
                      "data-[position*=bottom]:transform-[translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-(var(--toast-index)*var(--toast-peek))-(var(--toast-shrink)*var(--toast-calc-height))))_scale(var(--toast-scale))]",
                      "data-limited:opacity-0",
                      "data-expanded:h-(--toast-height)",
                      "data-position:data-expanded:transform-[translateX(var(--toast-swipe-movement-x))_translateY(var(--toast-calc-offset-y))]",
                      "data-[position*=top]:data-starting-style:transform-[translateY(calc(-100%-var(--toast-inset)))]",
                      "data-[position*=bottom]:data-starting-style:transform-[translateY(calc(100%+var(--toast-inset)))]",
                      "data-ending-style:opacity-0",
                      "data-ending-style:not-data-limited:not-data-swipe-direction:transform-[translateY(calc(100%+var(--toast-inset)))]",
                      "data-ending-style:data-[swipe-direction=left]:transform-[translateX(calc(var(--toast-swipe-movement-x)-100%-var(--toast-inset)))_translateY(var(--toast-calc-offset-y))]",
                      "data-ending-style:data-[swipe-direction=right]:transform-[translateX(calc(var(--toast-swipe-movement-x)+100%+var(--toast-inset)))_translateY(var(--toast-calc-offset-y))]",
                      "data-ending-style:data-[swipe-direction=up]:transform-[translateY(calc(var(--toast-swipe-movement-y)-100%-var(--toast-inset)))]",
                      "data-ending-style:data-[swipe-direction=down]:transform-[translateY(calc(var(--toast-swipe-movement-y)+100%+var(--toast-inset)))]",
                      "data-expanded:data-ending-style:data-[swipe-direction=left]:transform-[translateX(calc(var(--toast-swipe-movement-x)-100%-var(--toast-inset)))_translateY(var(--toast-calc-offset-y))]",
                      "data-expanded:data-ending-style:data-[swipe-direction=right]:transform-[translateX(calc(var(--toast-swipe-movement-x)+100%+var(--toast-inset)))_translateY(var(--toast-calc-offset-y))]",
                      "data-expanded:data-ending-style:data-[swipe-direction=up]:transform-[translateY(calc(var(--toast-swipe-movement-y)-100%-var(--toast-inset)))]",
                      "data-expanded:data-ending-style:data-[swipe-direction=down]:transform-[translateY(calc(var(--toast-swipe-movement-y)+100%+var(--toast-inset)))]",
                      toast.type === "halo" && "ef-halo ef-halo-toast ef-halo-frosted",
                      upsertReplayClassName(toast),
                    )}
                    data-slot="toast-popup"
                    data-position={position}
                    swipeDirection={swipeDirection}
                    toast={toast}
                  >
                    {toast.type === "halo" && <HaloEffect trail />}
                    <Toast.Content className="pointer-events-auto flex items-center justify-between gap-1.5 overflow-hidden px-3.5 py-3 text-sm transition-opacity duration-250 motion-reduce:transition-none data-behind:not-data-expanded:pointer-events-none data-behind:opacity-0 data-expanded:opacity-100">
                      <div className="flex min-w-0 flex-1 gap-2">
                        {Icon && (
                          <div
                            className="shrink-0 [&>svg]:h-lh [&>svg]:w-4 [&_svg]:pointer-events-none [&_svg]:shrink-0"
                            data-slot="toast-icon"
                          >
                            <Icon aria-hidden="true" className={toastIconClass(toast.type)} />
                          </div>
                        )}

                        <div className="flex min-w-0 flex-col gap-0.5 wrap-anywhere">
                          <Toast.Title
                            className={cn("font-medium", toastTitleClass(toast.type))}
                            data-slot="toast-title"
                          />
                          <Toast.Description
                            className="text-muted-foreground"
                            data-slot="toast-description"
                          />
                        </div>
                      </div>
                      {toast.actionProps && (
                        <Toast.Action
                          className={buttonVariants({ size: "xs" })}
                          data-slot="toast-action"
                        >
                          {toast.actionProps.children}
                        </Toast.Action>
                      )}
                      <ToastDismiss halo={toast.type === "halo"} />
                    </Toast.Content>
                  </Toast.Root>
                );
              })}
            </Toast.Viewport>
          </Toast.Portal>
        );
      })}
    </>
  );
}

function AnchoredToasts({
  portalProps,
}: {
  portalProps?: React.ComponentProps<typeof Toast.Portal>;
}): React.ReactElement {
  const { toasts } = Toast.useToastManager();
  const t = useEasyT("en-US");

  return (
    <Toast.Portal data-slot="toast-portal-anchored" {...portalProps}>
      <Toast.Viewport
        className="outline-none"
        aria-label={t("toast.notifications")}
        data-slot="toast-viewport-anchored"
      >
        {toasts.map((toast) => {
          const Icon = toast.type
            ? TOAST_ICONS[toast.type as keyof typeof TOAST_ICONS]
            : null;
          const tooltipStyle =
            (toast.data as { tooltipStyle?: boolean })?.tooltipStyle ?? false;
          const positionerProps = toast.positionerProps;

          if (!positionerProps?.anchor) {
            return null;
          }

          return (
            <Toast.Positioner
              key={toast.id}
              className="z-50 max-w-[min(--spacing(64),var(--available-width))]"
              data-slot="toast-positioner"
              sideOffset={positionerProps.sideOffset ?? 4}
              toast={toast}
            >
              <Toast.Root
                className={cn(
                  "relative text-balance border border-border bg-card not-dark:bg-clip-padding text-card-foreground text-xs transition-[scale,opacity] motion-reduce:transition-none data-ending-style:scale-98 data-starting-style:scale-98 data-ending-style:opacity-0 data-starting-style:opacity-0",
                  "rounded-lg shadow-(--easy-shadow-popup)",
                  toast.type === "halo" && "ef-halo ef-halo-toast ef-halo-frosted",
                  upsertReplayClassName(toast),
                )}
                data-slot="toast-popup"
                toast={toast}
              >
                {toast.type === "halo" && <HaloEffect trail />}
                {tooltipStyle ? (
                  <Toast.Content className="pointer-events-auto px-2 py-1">
                    <Toast.Title
                      className={toastTitleClass(toast.type)}
                      data-slot="toast-title"
                    />
                  </Toast.Content>
                ) : (
                  <Toast.Content className="pointer-events-auto flex items-center justify-between gap-1.5 overflow-hidden px-3.5 py-3 text-sm">
                    <div className="flex min-w-0 flex-1 gap-2">
                      {Icon && (
                        <div
                          className="shrink-0 [&>svg]:h-lh [&>svg]:w-4 [&_svg]:pointer-events-none [&_svg]:shrink-0"
                          data-slot="toast-icon"
                        >
                          <Icon aria-hidden="true" className={toastIconClass(toast.type)} />
                        </div>
                      )}

                      <div className="flex min-w-0 flex-col gap-0.5 wrap-anywhere">
                        <Toast.Title
                          className={cn("font-medium", toastTitleClass(toast.type))}
                          data-slot="toast-title"
                        />
                        <Toast.Description
                          className="text-muted-foreground"
                          data-slot="toast-description"
                        />
                      </div>
                    </div>
                    {toast.actionProps && (
                      <Toast.Action
                        className={buttonVariants({ size: "xs" })}
                        data-slot="toast-action"
                      >
                        {toast.actionProps.children}
                      </Toast.Action>
                    )}
                    <ToastDismiss halo={toast.type === "halo"} />
                  </Toast.Content>
                )}
              </Toast.Root>
            </Toast.Positioner>
          );
        })}
      </Toast.Viewport>
    </Toast.Portal>
  );
}

export interface ToastProviderProps extends Toast.Provider.Props {
  position?: ToastPosition;
  portalProps?: React.ComponentProps<typeof Toast.Portal>;
}

export function ToastProvider({
  children,
  position = "bottom-right",
  portalProps,
  ...props
}: ToastProviderProps): React.ReactElement {
  return (
    <Toast.Provider toastManager={rawToastManager} {...props}>
      {children}
      <Toasts portalProps={portalProps} position={position} />
    </Toast.Provider>
  );
}

export interface AnchoredToastProviderProps extends Toast.Provider.Props {
  portalProps?: React.ComponentProps<typeof Toast.Portal>;
}

export function AnchoredToastProvider({
  children,
  portalProps,
  ...props
}: AnchoredToastProviderProps): React.ReactElement {
  return (
    <Toast.Provider toastManager={anchoredToastManager} {...props}>
      {children}
      <AnchoredToasts portalProps={portalProps} />
    </Toast.Provider>
  );
}

export { Toast as ToastPrimitive };
