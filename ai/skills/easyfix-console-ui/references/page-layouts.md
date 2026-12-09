# Pages and complete workbenches

Source of truth: `src/components/EasyPages/`, `src/components/EasyPageContainer/`, `src/components/EasyPageLayout/`, and `src/components/EasyTabContainer/`, or the matching installed `.d.ts` exports.

## Select the correct level

| Need | Components and real API |
| --- | --- |
| Generic page content | `EasyPageContainer`: `header`, `footer`, `children`, `className`, `contentClassName` |
| Business tab page | `EasyTabPage`: required `title`, `items`; controlled state goes in `tabsProps.value` / `tabsProps.onValueChange` |
| Search-table page | `EasySearchTablePage`: required `title`, `tableProps`; optional `summary`, `footer` |
| Detail page | `EasyDetailPage`: required `title`, `children`; optional `summary`, `aside`, `footer` |
| Detail/body section | `EasyPageSection`: required `title`, `children`; optional `description`, `actions` |
| Entire workbench | `EasyPageLayout`: `rail`, `sidebar`, `header`, `aside`, `footer`, `children` |

The three page components also accept `description`, `breadcrumb`, `actions`, `status`, `className`, `headerClassName`, and `contentClassName`. They already compose `EasyPageContainer` and `EasyPageHeader`; avoid duplicate titles and extra wrapper cards.

`EasyTabItem` uses `{ value, label, content, disabled? }`. Do not substitute workspace tab `{ key, label }` items or place `activeKey` directly on `EasyTabPage`.

```tsx
import { useState, type ReactNode } from "react";
import { EasyTabPage } from "@easyfix/console-ui";

export function RecordTabs({ title, overviewLabel, historyLabel, overview, history }: {
  title: string; overviewLabel: string; historyLabel: string;
  overview: ReactNode; history: ReactNode;
}) {
  const [tab, setTab] = useState("overview");
  return <EasyTabPage title={title}
    items={[
      { value: "overview", label: overviewLabel, content: overview },
      { value: "history", label: historyLabel, content: history },
    ]}
    tabsProps={{ value: tab, onValueChange: (value) => {
      if (value != null) setTab(String(value));
    } }}
  />;
}
```

All text props in these examples should come from the host's translations. Replace local tab state with existing route/search-param state when the page needs reloadable or shareable selection. Keep business tab state separate from workspace open-page state.

For details, put the record heading/status and primary action in the page header, a compact summary in `summary`, grouped information in `EasyPageSection`, and related record context in `aside`. `EasyDetailPage.aside` is responsive page-local content; `EasyPageLayout.aside` is workbench-wide contextual content. Decide which one owns the information instead of duplicating it.

For embedded pages, inspect the host's existing context registration or aside slot. Do not assume the component library provides a universal host context API. If the host has no integration slot, establish ownership of a page-local aside before adding one.

## Workbench-only navigation

Use the following composition only when the user requests an entire standalone workbench or the target app owns its shell. An embedded page should not duplicate the host's rail, menus, workspace tabs, or global providers.

- `EasyPageLayout density="compact"` is the default. Its default widths are rail 48, sidebar 240, aside 280 pixels. Its container switches sidebar layout at 768 and aside layout at 1280 pixels; leave these behaviors with the component.
- `sidebarCollapsed` / `onSidebarCollapsedChange` and `asideOpen` / `onAsideOpenChange` control desktop preferences. Narrow overlay state is internal; do not treat those callbacks as the state of a narrow modal drawer.
- Rail items use `{ key, label, icon, disabled? }`; menu items additionally support recursive `children`, optional `badge`, and optional `icon`. Parent menu items expand; leaves trigger `onSelect(key)`. Three levels are supported without a separate menu implementation.
- `EasyWorkspaceTabs` is controlled: `items`, `activeKey`, `onSelect`, optional `onClose`. Items use `{ key, label, icon?, closable?, disabled? }`. The host chooses the active replacement when closing a tab and updates open items. Tabs do not navigate routes or manage page content automatically.
- Derive the menu leaf, active workspace tab, displayed page, and contextual aside from one route/page key. Keep an empty state when no record is selected. Do not invent `onRowClick` or `selectedRowKeys` props on `EasySearchTable`; a column `render` action can update selected record state.
- If placed inside an existing `<main>`, use `contentAs="div"` on a genuine nested workbench. Give the layout a bounded height when independent region scrolling is intended.

A small complete composition with three-level navigation, closable tabs, and a linked aside:

```tsx
import { useState, type ReactNode } from "react";
import { LayoutGrid } from "lucide-react";
import {
  EasyContextPanel, EasyNavigationMenu, EasyNavigationRail,
  EasyPageLayout, EasyWorkspaceTabs,
} from "@easyfix/console-ui";

type PageKey = "orders" | "details";
export function RepairWorkbench({ labels, pages, context }: {
  labels: Record<"repair" | "operations" | "orders" | "details" | "context", string>;
  pages: Record<PageKey, ReactNode>;
  context: Record<PageKey, ReactNode>;
}) {
  const [activeKey, setActiveKey] = useState<PageKey>("orders");
  const [openKeys, setOpenKeys] = useState<PageKey[]>(["orders"]);
  function select(key: string) {
    if (key !== "orders" && key !== "details") return;
    setActiveKey(key);
    setOpenKeys((current) => current.includes(key) ? current : [...current, key]);
  }
  function close(key: string) {
    if (key === "orders") return;
    setOpenKeys((current) => current.filter((item) => item !== key));
    if (activeKey === key) setActiveKey("orders");
  }
  return <EasyPageLayout density="compact" className="h-dvh"
    rail={<EasyNavigationRail activeKey="repair" onSelect={() => select("orders")}
      items={[{ key: "repair", label: labels.repair, icon: <LayoutGrid /> }]} />}
    sidebar={<EasyNavigationMenu activeKey={activeKey} onSelect={select} items={[
      { key: "repair", label: labels.repair, children: [
        { key: "operations", label: labels.operations, children: [
          { key: "orders", label: labels.orders },
          { key: "details", label: labels.details },
        ] },
      ] },
    ]} />}
    header={<EasyWorkspaceTabs activeKey={activeKey} onSelect={select} onClose={close}
      items={openKeys.map((key) => ({ key, label: labels[key], closable: key !== "orders" }))} />}
    aside={<EasyContextPanel title={labels.context}>{context[activeKey]}</EasyContextPanel>}
  >
    {pages[activeKey]}
  </EasyPageLayout>;
}
```

This example has local state and no router dependency. In production adapt `select`, `close`, and page lookup to the existing router; do not create a competing second route registry. Preserve meaningful selections when switching pages, and verify the aside follows both page and selected-record changes.
