"use client";

import { useContext, useMemo, useState, type ReactElement, type ReactNode } from "react";
import { ChevronRight, FileText, Folder, Search } from "lucide-react";
import { useEasyT } from "../../i18n";
import { cn } from "../../lib/utils";
import { MenuItem, MenuSub, MenuSubPopup, MenuSubTrigger } from "../ui/menu";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem } from "../ui/sidebar";
import { SidebarIconModeContext } from "../ui/sidebar-menu-mode";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "../ui/collapsible";
import { Input } from "../ui/input";
import { SidebarDismissContext } from "./sidebar-dismiss-context";

export type EasyNavigationMenuItem = {
  key: string;
  label: string;
  icon?: ReactNode;
  badge?: ReactNode;
  disabled?: boolean;
  children?: EasyNavigationMenuItem[];
};

export type EasyNavigationMenuProps = {
  items: EasyNavigationMenuItem[];
  activeKey?: string;
  onSelect: (key: string) => void;
  header?: ReactNode;
  footer?: ReactNode;
  label?: string;
  searchable?: boolean;
  filterPlaceholder?: string;
  emptyContent?: ReactNode;
  className?: string;
};

function filterItems(items: EasyNavigationMenuItem[], query: string): EasyNavigationMenuItem[] {
  if (!query) return items;
  return items.flatMap((item) => {
    if (item.label.toLocaleLowerCase().includes(query)) return [item];
    const children = item.children ? filterItems(item.children, query) : [];
    return children.length ? [{ ...item, children }] : [];
  });
}

function getActiveAncestors(items: EasyNavigationMenuItem[], activeKey?: string): Set<string> {
  const ancestors = new Set<string>();
  function visit(nodes: EasyNavigationMenuItem[], parents: string[]) {
    nodes.forEach((item) => {
      if (item.key === activeKey) parents.forEach((key) => ancestors.add(key));
      if (item.children) visit(item.children, [...parents, item.key]);
    });
  }
  visit(items, []);
  return ancestors;
}

/** 可递归的侧边菜单；父项展开分组，叶项触发 onSelect。 */
export function EasyNavigationMenu({ items, activeKey, onSelect, header, footer, label, searchable = true, filterPlaceholder, emptyContent, className }: EasyNavigationMenuProps): ReactElement {
  const t = useEasyT();
  const iconOnly = useContext(SidebarIconModeContext);
  const dismissSidebar = useContext(SidebarDismissContext);
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [filteredExpanded, setFilteredExpanded] = useState<{ query: string; values: Record<string, boolean> }>({ query: "", values: {} });
  const normalizedQuery = searchable && !iconOnly ? query.trim().toLocaleLowerCase() : "";
  const visibleItems = useMemo(() => filterItems(items, normalizedQuery), [items, normalizedQuery]);
  const activeAncestors = useMemo(() => getActiveAncestors(items, activeKey), [items, activeKey]);
  const overrides = normalizedQuery ? filteredExpanded.query === normalizedQuery ? filteredExpanded.values : {} : expanded;

  function changeExpanded(key: string, open: boolean) {
    if (normalizedQuery) {
      setFilteredExpanded({ query: normalizedQuery, values: { ...overrides, [key]: open } });
    } else {
      setExpanded((previous) => ({ ...previous, [key]: open }));
    }
  }

  function select(key: string) {
    onSelect(key);
    dismissSidebar?.();
  }

  function renderPopupItems(nodes: EasyNavigationMenuItem[]): ReactNode {
    return nodes.map((item) => {
      const content = <>{item.icon}<span>{item.label}</span>{item.badge}</>;
      if (item.children?.length) return (
        <MenuSub key={item.key}>
          <MenuSubTrigger disabled={item.disabled} isActive={activeAncestors.has(item.key)}>{content}</MenuSubTrigger>
          <MenuSubPopup>{renderPopupItems(item.children)}</MenuSubPopup>
        </MenuSub>
      );
      return <MenuItem key={item.key} disabled={item.disabled} isActive={item.key === activeKey}
        aria-current={item.key === activeKey ? "page" : undefined} onClick={() => select(item.key)}>{content}</MenuItem>;
    });
  }

  function renderItems(nodes: EasyNavigationMenuItem[], nested = false, parentDisabled = false): ReactNode {
    const List = nested ? SidebarMenuSub : SidebarMenu;
    const Item = nested ? SidebarMenuSubItem : SidebarMenuItem;
    return <List>{nodes.map((item) => {
      const disabled = parentDisabled || item.disabled;
      const selected = item.key === activeKey;
      const highlighted = selected || activeAncestors.has(item.key);
      const children = item.children?.length ? item.children : undefined;
      const open = overrides[item.key] ?? (Boolean(normalizedQuery) || activeAncestors.has(item.key));
      const content = <>
        {item.icon ?? (iconOnly ? (children ? <Folder /> : <FileText />) : null)}
        {!iconOnly && <>
          <span className="min-w-0 flex-1 truncate">{item.label}</span>
          {item.badge != null && <span className="shrink-0 text-xs">{item.badge}</span>}
          {children && <ChevronRight aria-hidden="true" className={cn("size-3.5 shrink-0 transition-transform motion-reduce:transition-none", open && "rotate-90")} />}
        </>}
      </>;
      const trigger = children && !iconOnly
        ? <CollapsibleTrigger disabled={disabled} />
        : <button type="button" disabled={disabled} onClick={children ? undefined : () => select(item.key)} />;
      const shared = {
        isActive: highlighted,
        "aria-current": selected ? "page" as const : undefined,
        "aria-label": item.label,
        render: trigger,
      };
      const button = nested
        ? <SidebarMenuSubButton {...shared}>{content}</SidebarMenuSubButton>
        : <SidebarMenuButton {...shared} tooltip={iconOnly ? item.label : undefined}
            collapsedMenu={iconOnly && children ? renderPopupItems(children) : undefined}
            className={cn("h-9 pointer-coarse:min-h-11", iconOnly && "mx-auto size-8 justify-center p-1")}
          >{content}</SidebarMenuButton>;
      return <Item key={item.key}>{children && !iconOnly
        ? <Collapsible open={open} onOpenChange={(next) => changeExpanded(item.key, next)}>
            {button}
            <CollapsiblePanel>{renderItems(children, true, disabled)}</CollapsiblePanel>
          </Collapsible>
        : button}</Item>;
    })}</List>;
  }

  return (
    <nav aria-label={label ?? t("pageLayout.navigation")} className={cn("flex h-full min-h-0 min-w-0 flex-1 flex-col", className)} data-slot="easy-navigation-menu" data-icon-mode={iconOnly}>
      {!iconOnly && header != null && <div className="shrink-0 border-b px-3 py-2">{header}</div>}
      {searchable && !iconOnly && <div className="relative shrink-0 px-2 py-2"><Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 z-10 size-3.5 -translate-y-1/2 text-muted-foreground" /><Input size="sm" value={query} onChange={(event) => setQuery(event.target.value)} aria-label={filterPlaceholder ?? t("actions.search")} placeholder={filterPlaceholder ?? t("actions.search")} inputClassName="pl-7 text-xs" /></div>}
      <div className={cn("min-h-0 flex-1 overflow-y-auto px-2 pb-2", iconOnly && "px-1 pt-2")}>
        {visibleItems.length ? renderItems(visibleItems) : <div role="status" className="px-2 py-5 text-center text-xs text-muted-foreground">{emptyContent ?? t("searchTable.empty")}</div>}
      </div>
      {!iconOnly && footer != null && <div className="mt-auto shrink-0 border-t px-3 py-2">{footer}</div>}
    </nav>
  );
}
