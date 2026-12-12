"use client";

import { useEffect, useRef, useState, type ReactElement, type ReactNode, type SyntheticEvent } from "react";
import { ArrowLeftToLine, ArrowRightToLine, ListX, RotateCw, SquareMinus, X } from "lucide-react";
import { useEasyT } from "../../i18n";
import { cn } from "../../lib/utils";
import { ContextMenu, ContextMenuItem, ContextMenuPopup, ContextMenuSeparator, ContextMenuTrigger } from "../ui/context-menu";
import { nextWorkspaceTab, workspaceCloseKeys, type WorkspaceTabCloseAction } from "./workspace-tab-actions";
import { ScrollArea } from "../ui/scroll-area";
import { Button } from "../ui/button";
import { EasyTabs, EasyTabsPrimitive, EasyTabsTrigger } from "../EasyTabContainer/EasyTabContainer";

export type EasyWorkspaceTabItem = {
  key: string;
  label: string;
  icon?: ReactNode;
  closable?: boolean;
  pinned?: boolean;
  disabled?: boolean;
};

export type EasyWorkspaceTabsProps = {
  items: EasyWorkspaceTabItem[];
  activeKey: string;
  onSelect: (key: string) => void;
  onClose?: (key: string) => void;
  /** Refresh this route and its current parameters. */
  onRefresh?: (key: string) => void;
  /** Apply all removals in one state update. Null means no enabled tab remains. */
  onCloseTabs?: (keys: string[], nextActiveKey: string | null) => void;
  contextMenu?: boolean;
  leading?: ReactNode;
  trailing?: ReactNode;
  label?: string;
  closeLabel?: (item: EasyWorkspaceTabItem) => string;
  className?: string;
};

const bulkActions = [
  ["others", SquareMinus], ["left", ArrowLeftToLine], ["right", ArrowRightToLine], ["all", ListX],
] as const;

/** The application owns open tabs, selection, and route refresh. */
export function EasyWorkspaceTabs({
  items, activeKey, onSelect, onClose, onRefresh, onCloseTabs, contextMenu = true,
  leading, trailing, label, closeLabel, className,
}: EasyWorkspaceTabsProps): ReactElement {
  const t = useEasyT();
  const viewportRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const selectedRef = useRef<HTMLDivElement>(null);
  const [targetKey, setTargetKey] = useState<string | null>(null);
  const focusKey = useRef<string | null>(null);
  const canClose = Boolean(onClose || onCloseTabs);
  const hasMenu = contextMenu && Boolean(onClose || onRefresh || onCloseTabs);
  const activeIndex = items.findIndex((item) => item.key === activeKey);

  useEffect(() => {
    const list = viewportRef.current;
    const tab = selectedRef.current;
    if (!list || !tab) return;

    // 只滚动标签栏，避免路由切换时带动外层页面或嵌入文档。
    const revealTab = () => {
      if (list.scrollWidth <= list.clientWidth) return;
      const bounds = list.getBoundingClientRect();
      const rect = tab.getBoundingClientRect();
      if (rect.left < bounds.left) list.scrollLeft += rect.left - bounds.left;
      else if (rect.right > bounds.right) list.scrollLeft += rect.right - bounds.right;
    };
    revealTab();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(revealTab);
    observer.observe(list);
    observer.observe(tab);
    return () => observer.disconnect();
  }, [activeKey, activeIndex]);

  function focusTab() {
    const list = listRef.current;
    if (!list) return null;
    const target = Array.from(list.querySelectorAll<HTMLElement>("[data-workspace-key]"))
      .find(element => element.dataset.workspaceKey === focusKey.current);
    return target?.querySelector<HTMLElement>('[role="tab"]:not([aria-disabled="true"]):not([disabled])')
      ?? list.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]') ?? list;
  }

  function closeKeys(keys: string[], invoked: string, action: WorkspaceTabCloseAction, direct = false) {
    if (!keys.length) return;
    const next = nextWorkspaceTab(items, activeKey, keys, action === "all" || action === "current" ? undefined : invoked);
    focusKey.current = keys.includes(invoked) ? next : invoked;
    if (direct && onClose) onClose(invoked);
    else if (onCloseTabs) onCloseTabs(keys, next);
    else if (keys.length === 1) onClose?.(keys[0]);
    if (direct) requestAnimationFrame(() => focusTab()?.focus({ preventScroll: true }));
  }

  function captureTarget(event: SyntheticEvent) {
    const element = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-workspace-key]") : null;
    const key = element?.dataset.workspaceKey;
    if (!key || !items.some(item => item.key === key && !item.disabled)) {
      event.stopPropagation();
      return;
    }
    focusKey.current = key;
    setTargetKey(key);
  }

  const list = (
    <ScrollArea orientation="horizontal" viewportRef={viewportRef} viewportProps={{ tabIndex: -1 }}>
      <EasyTabsPrimitive.List ref={listRef} tabIndex={-1} data-slot="easy-tabs-list" aria-label={label ?? t("pageLayout.navigation")} className="relative z-0 flex h-11 w-max min-w-full items-center justify-start gap-1 pointer-coarse:h-12 text-muted-foreground/72">
        {items.map((item) => (
          <div key={item.key} data-workspace-key={item.key} ref={item.key === activeKey ? selectedRef : undefined} className={cn("flex h-9 shrink-0 items-center pointer-coarse:h-11 rounded-md border border-transparent easy-interactive", item.key === activeKey ? "border-primary/30 bg-primary/8" : "hover:bg-muted")}>
            <EasyTabsTrigger value={item.key} disabled={item.disabled} aria-haspopup={hasMenu && !item.disabled ? "menu" : undefined} className={cn("h-9 gap-1.5 rounded-md px-2.5 text-sm font-normal sm:h-9 sm:text-sm pointer-coarse:min-h-11 data-active:font-medium", item.closable && !item.pinned && canClose && "pr-1")}>
              {item.icon != null && <span aria-hidden="true" className="flex shrink-0 [&_svg]:size-3.5">{item.icon}</span>}
              <span className="max-w-48 truncate">{item.label}</span>
            </EasyTabsTrigger>
            {item.closable && !item.pinned && canClose && <Button size="icon-xs" variant="ghost" disabled={item.disabled} className="me-1 size-6 rounded-sm sm:size-6 pointer-coarse:min-h-11 pointer-coarse:min-w-7" aria-label={closeLabel?.(item) ?? `${t("actions.close")} ${item.label}`} onClick={() => closeKeys([item.key], item.key, "current", true)}><X aria-hidden="true" className="size-3" /></Button>}
          </div>
        ))}
      </EasyTabsPrimitive.List>
    </ScrollArea>
  );

  function actionKeys(action: WorkspaceTabCloseAction) {
    return targetKey === null ? [] : workspaceCloseKeys(items, targetKey, action);
  }

  return (
    <div className={cn("flex h-11 min-w-0 shrink-0 items-center gap-1 bg-transparent px-1 pointer-coarse:h-12", className)} data-slot="easy-workspace-tabs">
      {leading != null && <div className="flex shrink-0 items-center">{leading}</div>}
      <EasyTabs value={activeKey} onValueChange={(value) => { if (value != null) onSelect(String(value)); }} className="min-w-0 flex-1">
        {hasMenu ? (
          <ContextMenu>
            <ContextMenuTrigger tabIndex={-1}
              onContextMenuCapture={captureTarget} onTouchStartCapture={captureTarget}
              onKeyDownCapture={event => {
                if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10")) captureTarget(event);
              }}>
              {list}
            </ContextMenuTrigger>
            <ContextMenuPopup aria-label={t("workspaceTabs.menu")} finalFocus={focusTab}>
              <ContextMenuItem disabled={!onRefresh || !items.some(item => item.key === targetKey && !item.disabled)}
                onClick={() => { if (targetKey !== null) onRefresh?.(targetKey); }}>
                <RotateCw />{t("workspaceTabs.refresh")}
              </ContextMenuItem>
              <ContextMenuSeparator />
              {onClose && !onCloseTabs && (
                <ContextMenuItem disabled={!actionKeys("current").length}
                  onClick={() => { if (targetKey !== null) closeKeys(actionKeys("current"), targetKey, "current"); }}>
                  <X />{t("workspaceTabs.current")}
                </ContextMenuItem>
              )}
              {bulkActions.map(([action, Icon]) => {
                const keys = actionKeys(action);
                const enabled = keys.length > 0 && Boolean(onCloseTabs || (onClose && keys.length === 1));
                return <ContextMenuItem key={action} disabled={!enabled}
                  onClick={() => { if (targetKey !== null && enabled) closeKeys(keys, targetKey, action); }}>
                  <Icon />{t(`workspaceTabs.${action}`)}
                </ContextMenuItem>;
              })}
            </ContextMenuPopup>
          </ContextMenu>
        ) : list}
      </EasyTabs>
      {trailing != null && <div className="flex shrink-0 items-center">{trailing}</div>}
    </div>
  );
}
