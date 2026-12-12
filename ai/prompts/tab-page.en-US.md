# Implement an Easyfix business tab page

Build `{page_name}` in `{project_path}` for `{requirements}`. Use `{tabs_and_content}` with the existing host and router described by `{host_and_route}`.

Use `$easyfix-console-ui` when available. Check installed `@easyfix/console-ui` types and reuse host theme and translations.

- Use `EasyTabPage` for views within the current workspace route. Pass `title` for screen readers and enable `showTitle` when a visible heading is needed.
- Give each entry in `items` a `value`, `label`, `content` and optional `disabled`. Use `tabsProps.value` and `tabsProps.onValueChange` for controlled tabs or initialize `tabsProps.defaultValue`.
- For restorable views, store the selection in the URL and fall back to an accessible view. Keep queries and drafts per view and ignore stale responses. Put shared actions in `tabsProps.listActions` and local actions inside each view.

Check reload, return navigation, disabled and unavailable views, keyboard selection and long labels on narrow screens. Run relevant project checks and report results and gaps.

[Guide](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/console/guide) · [Examples and source](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/console/cases)
