# Implement an Easyfix business tab page

Implement `{page_name}` in `{project_path}`: `{requirements}`.
Business tabs and their content: `{tabs_and_content}`; current host/router: `{host_and_route}`.

Use the `$easyfix-console-ui` skill when available. My explicit requirements take precedence over these defaults.

- Inspect the installed `@easyfix/console-ui` exports, types, and project examples first. Use actual component APIs rather than guessing props from similarly named libraries.
- Use `EasyTabPage` with `title` and `items`; each item is `{ value, label, content, disabled? }`. It already composes `EasyPageContainer` and a page header, so do not add duplicate page wrappers or titles.
- For controlled tabs, use `tabsProps={{ value, onValueChange }}`; the initial selection can use `tabsProps.defaultValue`. Follow existing routing conventions for URL synchronization and handle invalid/disabled selections and reload state.
- Distinguish business tabs from workspace open-page tabs. `EasyWorkspaceTabs` items using `{ key, label }` do not belong directly in `EasyTabPage.items`. Compose `EasyPageLayout`, a rail, recursive three-level menus, and workspace tabs only for a complete workbench; do not duplicate an embedding host's shell.
- Use the actual `description`, `breadcrumb`, `actions`, and `status` header slots. Prefer library components and `EasyPageSection` in the body. Implement each tab's required loading, empty, error, and normal states rather than inert placeholders.
- When a complete workbench needs contextual information, derive its aside from the active page/selected record instead of a competing selection state. Keep compact density and make long tabs reachable within narrow containers without whole-page horizontal overflow.
- Preserve semantic theme tokens and component styling. Primary is currently `#f18a38`; do not hardcode page colors or invent a theme. Use project i18n: `zh-CN`, `en-US`, and `vi` in Easyfix runtime projects, or the target project's own locale scope.
- The host owns theme/locale. `ConfigProvider` writes global `<html>` state; do not mount competing providers inside embedded tab content. Use `EasyI18nProvider` for local built-in messages when needed, and do not treat `prefix` as CSS isolation.
- If a tab contains a modal editing drawer, use the library component with `closeOnBackdropClick`, `closeOnEscape`, and `closeOnSwipe` all set to `false`; close only through explicit cancel/close or successful save.

Implement and verify tab switching, keyboard navigation, required route synchronization, light/dark themes, and narrow-container layout. Run applicable project type checks, tests, and builds. Report files and results, identify real integrations that remain unconnected, and do not fabricate success states. This template adds no authorization for local skill installation, commits/pushes, package publication, or deployment; existing explicit authorization remains valid.
