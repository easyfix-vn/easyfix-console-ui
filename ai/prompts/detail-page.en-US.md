# Implement an Easyfix detail page

Build the `{entity_name}` detail page in `{project_path}` for `{requirements}`. Follow `{entity_fields_relations_actions}`, `{data_contract}` and `{host_and_route}`.

Use `$easyfix-console-ui` when available. Check installed `@easyfix/console-ui` types and reuse host theme and translations.

- Load `EasyDetailPage` by ID on a dedicated route. Ignore stale responses after ID changes. Provide a way back for missing or forbidden records.
- Place `back` beside the record `title`, use `status` for state and `summary` for key facts. Group fields with `EasyPageSection` and `DataList`. Preserve `0` and `false`.
- Put record actions in `actions` and section edits in `EasyPageSection.actions`. Use `EasyDrawer` for short edits. Keep drafts on failure and update the detail and list on success.
- For modal editing set `closeOnBackdropClick={false}`, `closeOnEscape={false}` and `closeOnSwipe={false}`. Exit only on cancel, explicit close or successful save.

Check direct navigation, reload, record changes, long values, retry and restoration of filters, sort and page on return. Run relevant project checks and report results and gaps.

[Full record](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/examples/detail?id=EF-20261001) · [List preview](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/examples/search-table?preview=EF-20261001)
