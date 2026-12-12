import { ChevronDown, ChevronRight, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useEasyT } from "@/i18n";
import { cn } from "@/lib/utils";

export type EasyTreeNode = {
  id: string;
  label: ReactNode;
  children?: EasyTreeNode[];
  /** 使用自定义标签时，提供可匹配的文字。 */
  searchText?: string;
  disabled?: boolean;
  className?: string;
  data?: unknown;
};

export type EasyTreeSelectPanelProps = {
  treeData: EasyTreeNode[];
  selected?: string;
  onSelect?: (node: EasyTreeNode) => void;
  searchActions?: ReactNode;
  searchQuery?: string;
  actions?: ReactNode;
  empty?: ReactNode;
  className?: string;
  leftClassName?: string;
  rightClassName?: string;
  treeClassName?: string;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  centerActions?: boolean;
  renderItem?: (node: EasyTreeNode, state: EasyTreeRenderState) => ReactNode;
};

export type EasyTreeRenderState = {
  depth: number;
  expanded: boolean;
  selected: boolean;
  hasChildren: boolean;
  toggle: () => void;
};

function collectInitialExpanded(nodes: EasyTreeNode[]): Set<string> {
  const ids = new Set<string>();

  function walk(items: EasyTreeNode[]) {
    items.forEach((item) => {
      if (item.children?.length) {
        ids.add(item.id);
        walk(item.children);
      }
    });
  }

  walk(nodes);
  return ids;
}

function matchingNodes(nodes: EasyTreeNode[], query: string) {
  const ids = new Set<string>();
  function visit(node: EasyTreeNode, matchedParent: boolean): boolean {
    const text = node.searchText ?? (typeof node.label === "string" || typeof node.label === "number" ? String(node.label) : node.id);
    const matched = matchedParent || text.toLocaleLowerCase().includes(query);
    let visible = matched;
    for (const child of node.children ?? []) {
      if (visit(child, matched)) visible = true;
    }
    if (visible) ids.add(node.id);
    return visible;
  }
  for (const node of nodes) visit(node, false);
  return ids;
}

export function EasyTreeSelectPanel({
  treeData,
  selected,
  onSelect,
  searchActions,
  searchQuery = "",
  actions,
  empty = "No data",
  className,
  leftClassName,
  rightClassName,
  treeClassName,
  collapsible = false,
  defaultCollapsed = false,
  centerActions = false,
  renderItem,
}: EasyTreeSelectPanelProps): React.ReactElement {
  const t = useEasyT();
  const query = searchQuery.trim().toLocaleLowerCase();
  const visible = useMemo(() => query ? matchingNodes(treeData, query) : null, [treeData, query]);
  const roots = visible ? treeData.filter(node => visible.has(node.id)) : treeData;
  const list = useRef<HTMLUListElement>(null);
  const [searchFolds, setSearchFolds] = useState(() => ({ query, collapsed: new Set<string>() }));
  if (searchFolds.query !== query) {
    setSearchFolds({ query, collapsed: new Set() });
  }
  const initialExpanded = useMemo(() => collectInitialExpanded(treeData), [treeData]);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(initialExpanded);
  const [sideCollapsed, setSideCollapsed] = useState(defaultCollapsed);

  // Reveal deep-linked selections inside the navigation pane without moving page focus or scroll.
  useLayoutEffect(() => {
    const viewport = list.current?.parentElement;
    const item = list.current?.querySelector<HTMLElement>('[data-selected="true"]');
    if (query || !viewport || !item || viewport.scrollHeight <= viewport.clientHeight) return;
    const clip = viewport.getBoundingClientRect();
    const row = item.getBoundingClientRect();
    if (row.top < clip.top) viewport.scrollTop += row.top - clip.top;
    else if (row.bottom > clip.bottom) viewport.scrollTop += row.bottom - clip.bottom;
  }, [query, selected, sideCollapsed, treeData]);

  function toggleNode(id: string) {
    if (query) {
      setSearchFolds(previous => {
        const collapsed = new Set(previous.collapsed);
        if (collapsed.has(id)) collapsed.delete(id);
        else collapsed.add(id);
        return { query, collapsed };
      });
      return;
    }
    setExpandedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function moveFocus(event: KeyboardEvent<HTMLButtonElement>, node: EasyTreeNode, expanded: boolean, hasChildren: boolean) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const buttons = list.current?.querySelectorAll<HTMLButtonElement>("button[data-tree-select]:not(:disabled)");
    if (!buttons?.length) return;
    const index = Array.from(buttons).indexOf(event.currentTarget);
    const item = event.currentTarget.closest("li");
    let target: HTMLButtonElement | undefined | null;
    switch (event.key) {
      case "ArrowDown": target = buttons[Math.min(index + 1, buttons.length - 1)]; break;
      case "ArrowUp": target = buttons[Math.max(index - 1, 0)]; break;
      case "Home": target = buttons[0]; break;
      case "End": target = buttons[buttons.length - 1]; break;
      case "ArrowRight":
        if (hasChildren && !expanded) toggleNode(node.id);
        else target = item?.querySelector<HTMLButtonElement>(":scope > ul button[data-tree-select]:not(:disabled)");
        break;
      case "ArrowLeft":
        if (hasChildren && expanded) toggleNode(node.id);
        else target = item?.parentElement?.closest("li")?.querySelector<HTMLButtonElement>(":scope > div > button[data-tree-select]");
        break;
      default: return;
    }
    event.preventDefault();
    target?.focus();
  }

  function renderNode(node: EasyTreeNode, depth: number): React.ReactElement {
    const children = visible ? node.children?.filter(child => visible.has(child.id)) : node.children;
    const hasChildren = Boolean(children?.length);
    const expanded = query ? !searchFolds.collapsed.has(node.id) : expandedIds.has(node.id);
    const isSelected = selected === node.id;
    const state: EasyTreeRenderState = {
      depth,
      expanded,
      hasChildren,
      selected: isSelected,
      toggle: () => toggleNode(node.id),
    };

    return (
      <li key={node.id} className="space-y-1">
        <div
          className={cn(
            "relative flex items-stretch rounded-md text-sm transition-colors",
            node.disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
            isSelected && "bg-primary/10 text-primary",
            !node.disabled && (isSelected ? "hover:bg-primary/15" : "hover:bg-accent"),
            node.className,
          )}
          data-selected={isSelected || undefined}
          data-slot="easy-tree-item"
          style={{ "--tree-indent": `calc(0.5rem + ${depth} * 1rem)` } as React.CSSProperties}
        >
          {hasChildren && <button
            aria-label={`${t(expanded ? "actions.collapse" : "actions.expand")} ${typeof node.label === "string" || typeof node.label === "number" ? node.label : ""}`.trim()}
            aria-expanded={hasChildren ? expanded : undefined}
            className="absolute start-(--tree-indent) top-1/2 z-1 grid size-5 -translate-y-1/2 cursor-pointer place-items-center rounded-sm text-muted-foreground disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:size-11"
            disabled={node.disabled}
            onClick={() => toggleNode(node.id)}
            type="button"
          >
            {expanded ? (
              <ChevronDown className="size-4" />
            ) : (
              <ChevronRight className="size-4" />
            )}
          </button>}
          <button
            data-tree-select=""
            onKeyDown={event => moveFocus(event, node, expanded, hasChildren)}
            aria-pressed={isSelected}
            className={cn(
              "min-h-9 min-w-0 flex-1 cursor-pointer rounded-md pe-2 ps-(--tree-indent) text-start focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring disabled:cursor-not-allowed pointer-coarse:min-h-11",
              initialExpanded.size > 0 && "ps-[calc(var(--tree-indent)+1.5rem)] pointer-coarse:ps-[calc(var(--tree-indent)+2.875rem)]",
            )}
            disabled={node.disabled}
            onClick={() => onSelect?.(node)}
            type="button"
          >
            {renderItem ? renderItem(node, state) : node.label}
          </button>
        </div>
        {hasChildren && expanded && (
          <ul className="space-y-1">
            {children?.map((child) => renderNode(child, depth + 1))}
          </ul>
        )}
      </li>
    );
  }

  return (
    <div
      className={cn(
        "@container/easy-tree grid min-h-[420px] min-w-0 grid-cols-[min(17.5rem,34%)_minmax(0,1fr)] grid-rows-[auto_1fr] overflow-hidden rounded-lg border border-border bg-card text-card-foreground",
        className,
      )}
      data-slot="easy-tree-select-panel"
    >
      {!sideCollapsed && (
        <aside
          className={cn(
            "col-span-full flex min-h-0 min-w-0 flex-col border-b border-border @min-[40rem]/easy-tree:col-span-1 @min-[40rem]/easy-tree:row-span-2 @min-[40rem]/easy-tree:border-b-0 @min-[40rem]/easy-tree:border-e",
            leftClassName,
          )}
        >
          {searchActions && (
            <div className="border-b border-border p-3" data-slot="easy-tree-search-actions">
              <div className="flex items-center gap-2">
                <div className="min-w-0 flex-1">{searchActions}</div>
                {collapsible && (
                  <button
                    aria-label={t("actions.collapse")}
                    className="grid size-7 shrink-0 place-items-center rounded-md border border-input text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:size-11"
                    onClick={() => setSideCollapsed(true)}
                    type="button"
                  >
                    <PanelLeftClose className="size-4" />
                  </button>
                )}
              </div>
            </div>
          )}
          {!searchActions && collapsible && (
            <div className="flex justify-end border-b border-border p-2">
              <button
                aria-label={t("actions.collapse")}
                className="grid size-7 shrink-0 place-items-center rounded-md border border-input text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:size-11"
                onClick={() => setSideCollapsed(true)}
                type="button"
              >
                <PanelLeftClose className="size-4" />
              </button>
            </div>
          )}
          <div className={cn("max-h-48 min-h-0 flex-1 overflow-auto p-3 @min-[40rem]/easy-tree:max-h-none", treeClassName)}>
            {roots.length ? (
              <ul ref={list} className="space-y-1">{roots.map((node) => renderNode(node, 0))}</ul>
            ) : (
              <div className="grid h-full place-items-center text-sm text-muted-foreground">
                {empty}
              </div>
            )}
          </div>
        </aside>
      )}
      <section
        className={cn(
          "relative col-span-full min-h-0 min-w-0 overflow-auto p-4",
          sideCollapsed ? "row-span-2" : "@min-[40rem]/easy-tree:col-span-1 @min-[40rem]/easy-tree:row-span-2",
          centerActions && "flex flex-col items-start justify-center",
          rightClassName,
        )}
      >
        {collapsible && sideCollapsed && (
          <button
            aria-label={t("actions.expand")}
            className="absolute left-3 top-3 grid size-7 shrink-0 place-items-center rounded-md border border-input text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:size-11"
            onClick={() => setSideCollapsed(false)}
            type="button"
          >
            <PanelLeftOpen className="size-4" />
          </button>
        )}
        <div className={cn(collapsible && sideCollapsed && "mt-10")}>
          {actions}
        </div>
      </section>
    </div>
  );
}
