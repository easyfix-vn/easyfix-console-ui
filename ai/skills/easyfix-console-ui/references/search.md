# Independent search forms and search-table pages

Source of truth: `src/components/EasySearchForm/`, `src/components/EasySearchTable/`, and `src/components/EasyPages/EasySearchTablePage.tsx`, or the installed declarations. Import from `@easyfix/console-ui`; old deep paths are compatibility details, not the preferred consumer API.

## EasySearchForm owns form behavior

Required props: `fields: SearchFieldDef[]`, `onSearch(values)`. `SearchFormValues` is `Record<string, unknown>`.

- Each field has `key`, `labelKey`, `type`, with optional `placeholder`, `defaultValue`, `colSpan`. Types are `input`, `select` (`options: { label, value }[]`), `dateRange` (optional `showTime`), or `custom` (`render(value, onChange)`). Do not invent `name`, `component`, `fieldProps`, or Ant Design form APIs.
- Default `searchMode="auto"`: text input submits on blur/Enter; select/date/custom changes submit. `"manual"` keeps edits as drafts until Search/Enter. Keep custom empty values controlled; `null`, `false`, and `0` are meaningful values.
- Controlled values require `values` and `onValuesChange`; the parent must actually update them and initialize the complete value object. Controlled `values` are not automatically merged with defaults. `defaultValues` applies to uncontrolled initial values and reset values, overriding each field's `defaultValue`.
- Reset emits `onValuesChange(defaults)`, then **either** `onReset(defaults)` if provided **or** `onSearch(defaults)` if not. Supplying `onReset` transfers responsibility for the reset query to the caller. Do not invoke both callbacks again in an effect.
- `collapsed`, `onCollapsedChange`, `defaultCollapsed` and `collapseThreshold` control folding. Defaults are collapsed and five fields. `onToggle` is a legacy override; prefer the newer controlled pair in new code.
- `className`, `actionsClassName`, `showActions`, `hideActionsOnMobile` are available. `renderFooter({ actions })` composes an extra toolbar; render `actions` once. It is null when actions are inline, hidden, or there are no fields. `fields=[]` still permits a footer but produces no form grid/search buttons.
- Form layout uses its own container width: 1/2/3 columns at <640 / 640 / 1024 pixels, labels above controls below 768, and `colSpan` limited to the active column count. Do not duplicate viewport-only column logic in the host.

A controlled standalone filter, with a translated field label supplied by the host:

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

## EasySearchTable owns table/query coordination

`EasySearchTablePage` accepts `tableProps`, not table props spread directly on the page. Required table props are `columns`, `searchFields`, `data`, `total`, `page`, `pageSize`, and `onSearch(SearchParams)`. `SearchParams` contains `page`, `pageSize`, and filter keys. There is no built-in `request`, `pagination`, `rowKey`, `onAdd`, or `onRowClick` API in this version.

- `ColumnDef<T>` uses `key`, `headerKey`, optional `render(value, record)`, `width`, `fixed`, `sortable`, `hidden`, `defaultVisible`, `exportable`, and `exportValue`.
- Put business actions in `toolbarActions` or a column `render`. Optional `renderCard` / `renderListItem` add views; `loading` and `skeletonRows` supply loading states.
- The table already composes `EasySearchForm`; do not add a duplicate form above it unless the user explicitly needs a separate filter scope. Independent forms are for pages without the integrated table, or separately scoped controls.
- The table keeps search throttling (default 300ms), duplicate-query suppression, last submitted conditions, pagination and export state. Paging preserves submitted filters and does not apply unsubmitted manual drafts; a queued submitted query is retained when changing page size.
- Treat each `onSearch` payload as the new query. Blindly merging it into old filters can resurrect keys that reset removed. Make the initial load explicit: the table does not automatically call `onSearch` on mount.
- Remote pages send the query to existing API adapters, cancel/ignore stale responses, and update `data`, `total`, `page`, `pageSize`, loading and error state. Do not silently add an API client, fake endpoint, or a second query effect that duplicates requests.
- Built-in sorting operates on the supplied data; an `onSort` callback does not by itself fetch or globally sort remote records. Built-in CSV export exports supplied rows, usually the current page. Use the existing export workflow or verified `renderExportContent` contract when all matching server rows are required.
- `renderEmptyContent({ view, searchValues, reset })` can present recovery actions. `reset` is a no-argument action suitable for a button.

A local-data example with filtering before pagination and reset-safe query replacement:

```tsx
import { useState } from "react";
import {
  EasySearchTablePage, type ColumnDef, type SearchFieldDef, type SearchParams,
} from "@easyfix/console-ui";

type Order = { id: string; name: string; status: "active" | "closed" };
export function OrderSearchPage({ rows, labels }: {
  rows: Order[];
  labels: Record<"title" | "name" | "status" | "active" | "closed", string>;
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
    columns, searchFields, data: filtered.slice(start, start + query.pageSize),
    total: filtered.length, page: query.page, pageSize: query.pageSize,
    onSearch: setQuery,
  }} />;
}
```

The example uses localized strings in `headerKey`/`labelKey`, which the current translator supports as fallback text. In projects using library message dictionaries, prefer stable keys and register them for all supported locales. Replace the local filtering layer with the actual API contract when integrating remote data.
