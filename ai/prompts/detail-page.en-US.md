# Implement an Easyfix detail page

Implement a detail page for `{entity_name}` in `{project_path}`: `{requirements}`.
Fields, relationships, and actions: `{entity_fields_relations_actions}`; load/update contract: `{data_contract}`; host/router: `{host_and_route}`.

Use `$easyfix-console-ui` when available. My explicit requirements take precedence over the template defaults.

- Verify the installed `@easyfix/console-ui` exports and types first. Reuse existing data adapters, routing, and business components; do not guess props or endpoints.
- Organize the header with `EasyDetailPage`'s `title`, `description`, `breadcrumb`, `status`, and `actions`. Put the summary in `summary`, compose `EasyPageSection` through `children`, put related information in page-local `aside`, and optional bottom actions in `footer`. The page already includes its container; avoid duplicate titles or shells.
- Group information in business reading order with compact spacing and clear heading levels. Use suitable library components for dates, prices, statuses, and contact data after checking their APIs. Distinguish missing values from 0/false rather than presenting absence as valid data.
- Implement required loading, not-found, unauthorized, error/retry, and normal states according to real API responses. When the route record ID changes, update the content/context and prevent stale responses from replacing the new record.
- Distinguish `EasyDetailPage.aside` from the workbench's `EasyPageLayout.aside`. Choose one owner for each piece of context instead of duplicating panels. If the workbench aside is used, derive it from the current page and selected record.
- For an embedded page, deliver content without duplicating the rail, global header, sidebar, or workspace tabs. Compose `EasyPageLayout`, `EasyNavigationRail`, a three-level `EasyNavigationMenu`, `EasyWorkspaceTabs`, and `EasyContextPanel` only for an entire workbench, using compact density by default.
- Preserve semantic theme tokens and library styling. Primary is currently `#f18a38`; do not hardcode it in pages or introduce unrelated gradients, heavy shadows, or oversized cards. Reflow body/aside in narrow containers and prevent long values from breaking the page.
- Use project i18n: synchronize `zh-CN`, `en-US`, and `vi` in Easyfix runtime projects, or preserve the target project's locale scope. One host owns theme/locale. `ConfigProvider` changes global `<html>` state, so do not mount it again inside an embedded detail page. Local messages may use `EasyI18nProvider`; `prefix` does not isolate CSS.
- When editing is required, use `EasyDrawer` with `closeOnBackdropClick={false}`, `closeOnEscape={false}`, and `closeOnSwipe={false}`. Cancel/close must not submit. Keep input after validation/save failure; update the current detail/context and close after successful save. Use only the already-authorized real business operations.

Complete the implementation and verify record switching, data states, edit/cancel/failure/save, linked context, keyboard access, light/dark themes, and narrow containers. Run applicable type checks, tests, and builds, then report files and results. This template adds no authorization for local skill installation, commits/pushes, package publication, or deployment; existing explicit authorization remains valid.
