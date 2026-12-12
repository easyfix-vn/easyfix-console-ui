# 页面与工作区 / Pages and workspace

独立后台只挂一层壳，嵌入页只交付正文。工作区页签管理已打开的路由，业务标签切换当前页的视图。工作区已标明位置时，列表直接显示筛选，业务页直接显示标签。详情保留记录名称，表单保留任务标题，保存放在表单操作区。

自定义路由正文使用 EasyPageContainer。以下模板已包含容器，直接按场景选择。

| 页面模板 | 首屏呈现 | 状态与操作 |
| --- | --- | --- |
| `EasyTabPage` | `items` 对应页内业务视图 | `tabsProps` 控制当前值。共享操作放 `tabsProps.listActions`，独立操作放各视图。 |
| `EasySearchTablePage` | `tableProps` 对应筛选、结果与分页 | `toolbarStart` 放新增或批量操作，`toolbarEnd` 放结果工具。见[搜索](search.md)。 |
| `EasyDetailPage` | `back`、`title`、`status` 标明记录 | `summary` 放摘要，`actions` 操作整条记录，`EasyPageSection.actions` 操作单个分区。 |

前两个模板必传 `title`，默认供读屏。独立入口可用 `showTitle` 显示标题。独立页最小 100dvh，工作台页填满顶栏、底栏和留白以内的可用高度。紧凑嵌入示例可在宿主设置 --easy-page-min-height。

## Standalone layout

The workspace owns its dots background. Put each form or summary on one opaque Card or EasyPageSection. The search table includes its own surface.

Place one `EasyPageLayout` around the route outlet so navigation and workspace tabs survive page changes. Reuse the host shell when embedded. Keep the authorized route, highlighted menu leaf and active workspace tab in sync. A detail route can highlight its parent list.

- Fill the remaining grid track. The layout supplies compact `0.75rem` or comfortable `1.5rem` padding per side. Limit individual fields and scroll wide tables locally.
- The sidebar becomes an overlay below 768px of container width. An optional aside becomes an overlay below 1280px. Desktop `sidebarCollapsed` and `asideOpen` controls are separate from overlay state. Reserve `aside` for shared tools, help or reference material. Use `EasyNavigationRail` only for app switching.
- `EasyNavigationMenu` supports nested `children`. Parent items expand and leaves call `onSelect(key)`. Derive menu entries and open tabs from authorized routes. Retain each tab’s URL and query. Ignore stale entries after permissions change.
- Give every top-level entry an icon and an accessible name. The collapsed desktop sidebar keeps those icons available. A parent opens its submenu and a leaf follows its route. Use the built-in Sidebar behavior for nested groups and keyboard navigation. [Sidebar examples](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/navigation/sidebar)
- Use the built-in appearance of EasyNavigationMenu, EasyWorkspaceTabs and EasyTabContainer. The host sets `--primary` once. Keep hover transitions, selected colors and tab indicators in the library. The same convention applies to demos and business pages.
- Closing the active tab selects an accessible neighbor. Closing a background tab preserves the route. Keep a reachable landing page or handle an empty workspace. Restore keyboard focus to the active tab. A preview drawer stays on its parent tab.
- Bound the shell height for scrolling. If an existing `<main>` contains a genuine nested workspace, use `contentAs="div"`.

Open a workspace tab’s context menu with a secondary click, long press or Shift+F10. Use the target key and rendered order for Close others, Close left, Close right and Close all. Keep pinned tabs. Apply a batch once and navigate only if the active page closes. Prefer the retained target of a group command, then an available neighbor. Refresh the target view or mark it to refresh when next opened.

```tsx
import type { ReactNode } from "react";
import {
  EasyNavigationMenu, EasyPageLayout, EasyWorkspaceTabs,
  type EasyNavigationMenuItem, type EasyWorkspaceTabItem,
} from "@easyfix/console-ui";

type WorkspaceProps = {
  menu: EasyNavigationMenuItem[];
  tabs: EasyWorkspaceTabItem[];
  menuKey: string;
  activeKey: string;
  select: (key: string) => void;
  closeTabs: (keys: string[], nextActiveKey: string | null) => void;
  refresh: (key: string) => void;
  children: ReactNode;
};

export function Workspace({ menu, tabs, menuKey, activeKey, select, closeTabs, refresh, children }: WorkspaceProps) {
  return <EasyPageLayout density="compact" className="h-dvh"
    sidebar={<EasyNavigationMenu items={menu} activeKey={menuKey} onSelect={select} />}
    header={<EasyWorkspaceTabs items={tabs} activeKey={activeKey} onSelect={select} onCloseTabs={closeTabs} onRefresh={refresh} />}>
    {children}
  </EasyPageLayout>;
}
```

## Searchable split views

Use one selectable row per flat category and a tree for a parent–child hierarchy. Give both panes aligned edges, a visible selection and a separate focus indicator. Filter the choices without changing the current selection or clearing the results. Tree matches retain their ancestor paths. Clearing the search restores the preceding expansion state. A selection updates the result heading, data and paging together. At narrow container widths place choices above results and keep wide tables scrollable within their pane.

[配件分类与库存](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/examples/parts) · [网点树与排班](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/examples/service-network)

## Detail routes

For detail and entry routes, put a button-styled router link in `back`, next to the task or record title. Use `actions` at the trailing edge. Keep other metadata in the content. Fill the available workspace height and let longer content grow. Preserve meaningful zero and false values. On a record change discard stale requests. Offer retry on failure and a safe return for missing or forbidden records. Restore the original list filters, sort, page and page size on return.

## Business tabs

Use `{ value, label, content, disabled? }` items. Control the view through `tabsProps.value` and `tabsProps.onValueChange` or initialize with `tabsProps.defaultValue`. Replace local state with the URL’s `view` parameter when selection must survive reload. Validate it against accessible views and preserve each view’s query.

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
