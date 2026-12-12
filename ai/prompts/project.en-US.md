# Build an Easyfix console interface

Implement `{requirements}` in `{project_path}`. The target is `{standalone_workbench_or_embedded_page}`. Follow `{existing_contracts_or_inspect_project}` for routes and APIs.

Use `$easyfix-console-ui` when available. Check installed `@easyfix/console-ui` types and reuse host theme and translations.

- Embedded pages inherit navigation, theme and language. For standalone consoles, use `EasyPageLayout` with `EasyNavigationMenu` in `sidebar` and controlled `EasyWorkspaceTabs` in `header`. Derive menu, tabs and content from authorized routes.
- Use `EasyTabPage` for in-page views and `EasySearchTablePage` for lists. Both require `title`. Set `showTitle` for a visible standalone heading. Use `EasyDetailPage` for full records and `EasyPageContainer` for custom content.
- Load styles once. Reuse host spacing, semantic colors, radii and shadows. Scroll wide tables locally. Load pages and heavy examples on demand.
- Reuse project data adapters. Easyfix runtime sub-apps use `src/api/` and the shared `request`, update `zh-CN`, `en-US` and `vi`, and run `pnpm generate` after route manifest changes.
- For modal editing set `closeOnBackdropClick={false}`, `closeOnEscape={false}` and `closeOnSwipe={false}`. Exit only on cancel, explicit close or successful save.

Check route restoration, loading, empty results, failure, access denial, narrow layouts, keyboard use and both themes. Run relevant project checks and report results and gaps.

[Guide](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/console/guide) · [Examples and source](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/console/cases)
