# Implement an Easyfix search-table page

Build `{page_name}` in `{project_path}` for `{requirements}`. Use `{data_contract}` and `{filters_columns_actions}` in `{remote_or_local_demo}` mode.

Use `$easyfix-console-ui` when available. Check installed `@easyfix/console-ui` types and reuse host theme and translations.

- Pass `title` and `tableProps` to `EasySearchTablePage`. Enable `showTitle` for a visible heading. The built-in `EasySearchTable` includes filters, results and pagination.
- Define `columns` and `searchFields`. Keep Search and Reset with the fields. Include only requested and permitted actions. Put Create and bulk actions in `toolbarStart` and result tools in `toolbarEnd`.
- Load on entry and replace committed filters via `onSearch(params)`. The table owns drafts. Only standalone `EasySearchForm` accepts `values/onValuesChange`. Page with submitted filters.
- Filter and sort before paging. Pass the current slice as `data` and the match count as `total`. Sync `page` and `pageSize`. Restart at page one after query or sort changes. Use `onSort` for global ordering when required.
- Set `showExport={false}` if export is out of scope or unauthorized. Built-in CSV covers supplied rows. Use the project API for full exports. Add preview, detail routes or URL restoration only when required.

Check reset, paging with manual drafts, empty results, retry, narrow layouts and enabled actions. Run relevant project checks and report results and gaps.

[List](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/examples/search-table) · [Preview](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/examples/search-table?preview=EF-20261001) · [Full record](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/examples/detail?id=EF-20261001)
