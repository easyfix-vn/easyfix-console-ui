---
name: easyfix-console-ui
description: Build or refine React admin interfaces with @easyfix/console-ui, including page layouts, navigation, search forms, tables, details, and drawers. Use when the target project uses or explicitly requests the Easyfix component library; preserve the host application's shell and theme conventions.
---

# Easyfix Console UI

Use the shared components and their actual APIs to implement the requested screen. The user's explicit requirements and the target repository's instructions determine scope; this skill supplies Easyfix defaults, not a replacement product specification.

## Establish the boundary

- Inspect the target application's package version, router, style entry, theme/locale owner, and nearby pages before editing. Prefer existing business components and API adapters.
- Confirm imports and props from the installed package exports/types, or the matching library source. These references describe the library source at `0.3.14`; the installed version is authoritative. Do not infer APIs from similarly named Ant Design, shadcn, or other libraries.
- Distinguish a page inside an existing shell from an entire standalone workbench. Embedded pages use page components without another rail, sidebar, workspace tab bar, global header, or global provider.
- Use existing project commands to type-check/build and verify the requested interactions. Check actual available container widths, including narrow embedded panes; a wide browser does not imply a wide page.

## Choose the relevant reference

| Work | Read |
| --- | --- |
| Theme, shared CSS, locale, host ownership | [references/theme.md](references/theme.md) |
| Tab/detail pages or a complete workbench | [references/page-layouts.md](references/page-layouts.md) |
| Standalone search forms or search-table pages | [references/search.md](references/search.md) |
| Modal editing drawers | [references/drawers.md](references/drawers.md) |

## Apply the library conventions

- Prefer package-root imports from `@easyfix/console-ui`. Reuse its buttons, inputs, cards, navigation, tabs, tables, and drawers instead of rebuilding those controls with unrelated libraries or raw CSS.
- Page content uses `EasyPageContainer`, or `EasyTabPage`, `EasySearchTablePage`, and `EasyDetailPage`, which already compose it. Do not nest a second page container just to recreate the same header/footer.
- For a complete workbench, compose `EasyPageLayout`, `EasyNavigationRail`, `EasyNavigationMenu`, `EasyWorkspaceTabs`, and `EasyContextPanel`. Keep one selected route/page key driving menu selection, tabs, content, and the contextual aside. The menu supports recursive children, including three levels.
- Default to the existing compact information density. Use semantic tokens for backgrounds, text, borders, selection, and focus. The current primary token is orange `#f18a38`; do not hardcode that hex into page components or invent a separate palette.
- `ConfigProvider` changes the document's theme class and language. Let one host own theme/locale; do not add conflicting providers in embedded micro-frontends. `EasyI18nProvider` can supply local component translations. `prefix` is reserved metadata, not CSS isolation.
- In Easyfix, a **modal drawer** explicitly sets `closeOnBackdropClick={false}`, `closeOnEscape={false}`, and `closeOnSwipe={false}`. Close through an explicit cancel/close action or a successful save. A layout's narrow navigation overlay is a different interaction and retains its built-in dismissal behavior.
- Keep user-visible text in the target project's translation system. Easyfix runtime projects maintain `zh-CN`, `en-US`, and `vi` together. Preserve another project's explicitly chosen locale set.

## Integrate and verify

Use the application's existing data-loading and routing conventions. Do not put HTTP calls into library presentation components or fabricate endpoints. In an Easyfix runtime sub-app, use its `src/api/` adapters and shared `request`; change its route manifest and regenerate generated files rather than editing generated frames.

Verify the states relevant to the task: loading, empty/error, selection, search/reset/pagination, tab changes, drawer validation/save failure, and keyboard behavior. Test light/dark modes and widths around 320, 768, 1024, and 1440 pixels when layout changes warrant it. Container-based behavior must also work inside a narrow host.

Report the delivered files, behavior, checks, and any unverified integration. This skill itself does not authorize installation into local skill directories, commits, pushes, package publication, or deployment; existing explicit user authorization remains valid. Do not add those actions to a page implementation request.
