"use client";

import { CircleAlertIcon } from "lucide-react";
import type * as React from "react";
import { useEasyT } from "@/i18n";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverPopup,
  PopoverTrigger,
  PopoverDescription,
  PopoverPrimitive,
  PopoverTitle,
} from "@/components/ui/popover";

export type PopconfirmProps = {
  title: React.ReactNode;
  description?: React.ReactNode;
  onConfirm?: () => void;
  onCancel?: () => void;
  confirmText?: string;
  cancelText?: string;
  icon?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactElement;
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  className?: string;
};

export function Popconfirm({
  title,
  description,
  onConfirm,
  onCancel,
  confirmText,
  cancelText,
  icon,
  open,
  onOpenChange,
  children,
  side = "top",
  align = "center",
  className,
}: PopconfirmProps): React.ReactElement {
  const t = useEasyT("zh-CN");

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverPopup
        side={side}
        align={align}
        className={cn("w-72 max-w-full", className)}
        sideOffset={8}
      >
        <div className="flex gap-2.5">
          <div aria-hidden="true" className="mt-0.5 shrink-0 text-warning">
            {icon || <CircleAlertIcon className="size-4" />}
          </div>
          <div className="min-w-0 flex-1 space-y-1 [overflow-wrap:anywhere]">
            <PopoverTitle>{title}</PopoverTitle>
            {description && (
              <PopoverDescription>{description}</PopoverDescription>
            )}
            <div className="flex flex-wrap justify-end gap-2 pt-2 [&>button]:h-auto [&>button]:min-h-7 [&>button]:max-w-full [&>button]:whitespace-normal [&>button]:break-words">
              <PopoverPrimitive.Close render={<Button size="xs" variant="outline" />} onClick={() => onCancel?.()}>
                {cancelText ?? t("actions.cancel")}
              </PopoverPrimitive.Close>
              <PopoverPrimitive.Close render={<Button size="xs" />} onClick={() => onConfirm?.()}>
                {confirmText ?? t("actions.confirm")}
              </PopoverPrimitive.Close>
            </div>
          </div>
        </div>
      </PopoverPopup>
    </Popover>
  );
}
