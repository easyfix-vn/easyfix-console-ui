# 表单与列表 / Search forms and tables

筛选、表头、数据和分页共用一个面板。已提交的条件用于翻页与导出，草稿只在提交后生效。默认不挂右侧详情。

表格区域使用 EasySearchTable，完整列表页通过 EasySearchTablePage.tableProps 配置同一组件。右上角的内置视图切换、导出与列设置和 toolbarEnd 扩展工具共用一组。分页器的总数、每页条数、页码、跳页和前后翻页全部从左排列，空间不足时自然换行。见 [SearchTable 组件示例](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/data/search-table)。

[列表 / List](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/examples/search-table) · [快速查看 / Preview](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/examples/search-table?preview=EF-20261001) · [完整记录 / Detail](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/examples/detail?id=EF-20261001)

## Independent filters

Use `EasySearchForm` for a separate filter scope. It requires `fields: SearchFieldDef[]` and `onSearch(values)`. `SearchFormValues` is a `Record<string, unknown>`.

- Fields use `key`, `labelKey`, `type` and optional `placeholder`, `defaultValue` and `colSpan`. Types are `input`, `select` with `{ label, value }[]` options, `dateRange` with optional `showTime` and `showTimeZone` and `custom` with `render(value, onChange)`.
- Default `searchMode="auto"` submits on text blur, clear, Enter or a select, date or custom change. `"manual"` applies drafts on Search or Enter. Keep meaningful `null`, `false` and `0` values.
- Control `values` with `onValuesChange` and initialize the full object. For uncontrolled forms `defaultValues` overrides field defaults. Reset restores defaults, calls `onValuesChange` and then calls `onReset(defaults)` if supplied or `onSearch(defaults)` otherwise. Run one reset query.
- Order fields by frequency. Fold low-frequency filters with `collapseThreshold` (table: `searchCollapseThreshold`, default 5). Collapsing retains draft and committed values. Use the component’s container-responsive grid, aligned labels and equal-height query controls (36px on narrow containers, 32px on larger ones). Table grids switch to two, three and four tracks at 520, 768 and 960px including actions. Labels share a row with controls from 256–519px and from 768px up.
- Render `renderFooter({ actions })` actions once. They can be null when hidden, inline or there are no fields.

```tsx
import { useState } from "react";
import { EasySearchForm, type SearchFormValues } from "@easyfix/console-ui";

export function KeywordFilter({ label, onApply }: {
  label: string; onApply: (values: SearchFormValues) => void;
}) {
  const [values, setValues] = useState<SearchFormValues>({ keyword: "" });
  return <EasySearchForm
    fields={[{ key: "keyword", labelKey: label, type: "input" }]}
    values={values} onValuesChange={setValues}
    defaultValues={{ keyword: "" }} searchMode="manual" onSearch={onApply}
  />;
}
```

## Search-table pages

Pass `columns`, `searchFields`, `data`, `total`, `page`, `pageSize` and `onSearch` through `EasySearchTablePage.tableProps`. Set the page title for screen readers. Use `showTitle` for a visible standalone heading.

The table includes `EasySearchForm`. Keep filters, results and paging in one panel with local horizontal scrolling.

- 只接入需求范围内且用户有权使用的操作。查询、重置与展开共用字段后的下一格。下方 `toolbarStart` 放新增或批量操作，`toolbarEnd` 放刷新等结果工具。列用 `key`、`headerKey`、可选的 `render(value, record)`。
- 首屏主动加载。表格内部维护草稿，`values` 和 `onValuesChange` 仅适用于独立的 `EasySearchForm`。用 `onSearch(params)` 替换已提交条件和分页，重置时允许移除旧键。忽略过期请求，手动模式翻页沿用已提交条件。
- 先筛选排序，再分页。`data` 传当前页，`total` 传匹配总数。条件、排序、页长改变时回到首页。内置排序只处理传入的行，全量排序通过 `onSort` 接入数据层。
- 未要求导出或无权限时设 `showExport={false}`（默认开启）。内置 CSV 只处理传入行，用 `exportable: false` 排除操作列。导出全部匹配结果时使用已提交条件与业务接口。
- 按需恢复路由状态。需分享或刷新还原时，将已提交条件、排序和分页写入 URL，首次挂载用字段 `defaultValue` 和 `defaultSort` 还原控件。预览用 `EasyDrawer`，仅在需要链接时写入 `preview`。完整详情另用 `EasyDetailPage` 路由。
- 区分首次加载和刷新，失败可重试。`renderEmptyContent({ view, searchValues, reset })` 可按权限提供创建或重置。判断有无匹配使用已提交条件，`searchValues` 可能包含未提交草稿。

This local example filters before slicing. Supply translated strings or dictionary keys for `headerKey` and `labelKey`.

```tsx
import { useState } from "react";
import {
  Button, EasySearchTablePage, type ColumnDef, type SearchFieldDef, type SearchParams,
} from "@easyfix/console-ui";

type Order = { id: string; name: string; status: "active" | "closed" };
export function OrderSearchPage({ rows, labels, onCreate }: {
  rows: Order[];
  onCreate: () => void;
  labels: Record<"title" | "create" | "name" | "status" | "active" | "closed", string>;
}) {
  const [query, setQuery] = useState<SearchParams>({ page: 1, pageSize: 10 });
  const columns: ColumnDef<Order>[] = [
    { key: "name", headerKey: labels.name },
    { key: "status", headerKey: labels.status, render: (_, record) => labels[record.status] },
  ];
  const searchFields: SearchFieldDef[] = [
    { key: "keyword", labelKey: labels.name, type: "input" },
    { key: "status", labelKey: labels.status, type: "select", options: [
      { label: labels.active, value: "active" }, { label: labels.closed, value: "closed" },
    ] },
  ];
  const keyword = String(query.keyword ?? "").trim().toLocaleLowerCase();
  const filtered = rows.filter((row) => row.name.toLocaleLowerCase().includes(keyword)
    && (!query.status || row.status === query.status));
  const start = (query.page - 1) * query.pageSize;
  return <EasySearchTablePage title={labels.title} tableProps={{
    showExport: false,
    toolbarStart: <Button onClick={onCreate}>{labels.create}</Button>,
    columns, searchFields, data: filtered.slice(start, start + query.pageSize),
    total: filtered.length, page: query.page, pageSize: query.pageSize,
    onSearch: setQuery,
  }} />;
}
```
