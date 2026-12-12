"use client";

import type { ReactElement } from "react";
import { useEasyT } from "@/i18n";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "./avatar";
import { Popover, PopoverPopup, PopoverTrigger } from "./popover";

export type AvatarStackItem = { id: string; name: string; src?: string; initials?: string };
export type AvatarStackProps = {
  items: readonly AvatarStackItem[];
  label: string;
  maxVisible?: number;
  size?: "sm" | "default" | "lg";
  className?: string;
};

function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return (Array.from(parts[0] ?? "")[0] ?? "") + (parts.length > 1 ? Array.from(parts[parts.length - 1])[0] : "");
}

export function AvatarStack({ items, label, maxVisible = 4, size = "default", className }: AvatarStackProps): ReactElement {
  const t = useEasyT("zh-CN");
  const limit = Number.isFinite(maxVisible) ? Math.max(0, Math.floor(maxVisible)) : items.length;
  const hidden = items.slice(limit);
  const sizeClass = { sm: "size-6 text-[10px]", default: "size-8 text-xs", lg: "size-10 text-sm" }[size];
  const style = cn("ring-2 ring-(--easy-avatar-ring,var(--card))", sizeClass);
  return <div role="group" aria-label={label} data-slot="avatar-stack"
    className={cn("inline-flex max-w-full flex-wrap items-center gap-y-1 py-0.5 ps-0.5 *:not-first:-ms-2", size === "sm" && "*:not-first:-ms-1.5", size === "lg" && "*:not-first:-ms-2.5", className)}>
    {items.slice(0, limit).map(item => <Avatar key={item.id} role="img" aria-label={item.name} title={item.name} className={style}>
      {item.src && <AvatarImage src={item.src} alt="" />}
      <AvatarFallback aria-hidden="true">{item.initials ?? initials(item.name)}</AvatarFallback>
    </Avatar>)}
    {hidden.length > 0 && <Popover>
      <PopoverTrigger aria-label={t("avatarStack.more", { count: hidden.length })}
        className={cn("relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full bg-secondary font-medium text-secondary-foreground outline-none hover:bg-accent focus-visible:ring-ring", style)}>
        +{hidden.length}
      </PopoverTrigger>
      <PopoverPopup aria-label={label} align="end" className="max-w-[calc(100vw-2rem)]">
        <ul className="max-h-60 space-y-1 overflow-y-auto text-sm">
          {hidden.map(item => <li className="wrap-anywhere" key={item.id}>{item.name}</li>)}
        </ul>
      </PopoverPopup>
    </Popover>}
  </div>;
}
