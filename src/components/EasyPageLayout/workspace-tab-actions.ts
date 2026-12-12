import type { EasyWorkspaceTabItem } from "./EasyWorkspaceTabs";

export type WorkspaceTabCloseAction = "current" | "others" | "left" | "right" | "all";

export function canCloseTab(item: EasyWorkspaceTabItem) {
  return Boolean(item.closable && !item.pinned && !item.disabled);
}

/** Use the displayed order and the invocation target, independently of selection. */
export function workspaceCloseKeys(items: EasyWorkspaceTabItem[], target: string, action: WorkspaceTabCloseAction) {
  const index = items.findIndex(item => item.key === target && !item.disabled);
  if (index < 0) return [];
  return items.filter((item, i) => {
    if (!canCloseTab(item)) return false;
    switch (action) {
      case "current": return i === index;
      case "others": return i !== index;
      case "left": return i < index;
      case "right": return i > index;
      case "all": return true;
    }
  }).map(item => item.key);
}

export function nextWorkspaceTab(items: EasyWorkspaceTabItem[], active: string, closed: string[], target?: string) {
  const removed = new Set(closed);
  const available = (item: EasyWorkspaceTabItem) => !item.disabled && !removed.has(item.key);
  const index = items.findIndex(item => item.key === active);
  if (index >= 0 && available(items[index])) return active;
  if (target && items.some(item => item.key === target && available(item))) return target;
  for (let i = index - 1; i >= 0; i--) {
    if (available(items[i])) return items[i].key;
  }
  return items.find(available)?.key ?? null;
}
