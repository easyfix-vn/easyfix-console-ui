# Implement an Easyfix modal editing drawer

Implement `{requirements}` for `{entity_name}` in `{project_path}`. Follow `{fields_and_validation}`, `{save_contract}` and `{trigger_and_owner_page}`.

Use `$easyfix-console-ui` when available. Check installed `@easyfix/console-ui` types and reuse host theme and translations.

- Control `EasyDrawer` with `open`, `onOpenChange`, the record and draft in the owner. Reset on record changes and preserve unsaved input on refresh.
- Set `closeOnBackdropClick={false}`, `closeOnEscape={false}` and `closeOnSwipe={false}` for modal editing. Exit only on cancel, explicit close or successful save.
- For one form put Cancel and Submit in `footer` and link Submit with the `form` attribute. Reset only the current draft on tab-local cancel or successful save. Clear all drafts only on explicit dismissal of the whole drawer. Show field errors in `FieldError`.
- Keep Save outside `EasyDrawerClose`. Prevent duplicate submissions, retain input on failure and update the owner on success. Keep the drawer mounted through `onOpenChangeComplete(false)`, then clear state and restore trigger focus.

Check backdrop, Escape, swipe, cancel, retry, save, reopening and the footer on narrow screens. Run relevant project checks and report results and gaps.

[Preview and edit](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/examples/search-table?preview=EF-20261001) · [Full record](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/examples/detail?id=EF-20261001)
