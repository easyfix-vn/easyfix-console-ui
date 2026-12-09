# Theme and host ownership

Use this reference for app entry setup, visual styling, locale, and micro-frontend embedding. Recheck the installed version before changing setup. In the library repository, the authoritative files are `src/styles/index.css`, `src/components/ui/config-provider.tsx`, `src/i18n/index.tsx`, and the package exports.

## Shared styles

Import `@easyfix/console-ui/styles.css` once through the application's existing style entry. Retain its existing Tailwind v4 integration when present. Do not load both a published CSS bundle and a separately compiled copy of the same library source; duplicate utilities can override newer container rules. Do not rewrite a working Tailwind pipeline merely to use this skill.

Current theme facts:

- `--primary`, `--ring`, and `--sidebar-primary` are `#f18a38` in both light and dark themes.
- Page code consumes `bg-primary`, `text-primary`, `text-primary-foreground`, `bg-background`, `text-foreground`, `bg-card`, `text-card-foreground`, `bg-muted`, `text-muted-foreground`, `border-border`, and `ring-ring` as appropriate.
- Existing `Button`/`EasyButton` variants already apply the shared primary and focus styling. Prefer them to manually recoloring a button.
- Border radius is tokenized (`--radius` currently `0.4rem`). Preserve existing component radii and compact spacing; do not add oversized cards, pervasive shadows, gradients, or a new brand palette without a requirement.
- Use visible labels, text/icons for statuses, and focus indicators. Token reuse does not replace checking contrast in the final rendered state.

## One document-level owner

`ConfigProvider` accepts `locale`, `theme`, `timeZone`, `messages`, `prefix`, and `children`. `theme` is `"light" | "dark" | "system"`; supported built-in locales are `"zh-CN" | "en-US" | "vi"`.

It writes `.dark` and `lang` on `document.documentElement`. Nesting one does **not** scope those changes to its subtree. Use one document-level owner and integrate with any owner already present. An embedded micro-frontend must follow the host's theme/locale contract instead of competing to update the document. `prefix` is reserved for future namespace support; it neither prefixes current CSS classes nor isolates styles.

Only for a standalone application with no existing provider, an entry boundary can look like this:

```tsx
import type { ReactNode } from "react";
import { ConfigProvider, type EasyLocale, type LocaleMessages } from "@easyfix/console-ui";
import "@easyfix/console-ui/styles.css";

export function StandaloneProviders({ children, locale, messages }: {
  children: ReactNode;
  locale: EasyLocale;
  messages: LocaleMessages;
}) {
  return <ConfigProvider theme="system" locale={locale} messages={messages}>
    {children}
  </ConfigProvider>;
}
```

For local component translations without changing global theme/language, `EasyI18nProvider` accepts `locale`, `messages`, and `children`. Its `messages` is the dictionary for the selected locale, not a map of all locales. Feed business `labelKey`/`headerKey` paths through that dictionary, or pass translated strings when the host's translation system supplies them. Keep the host's locale state authoritative.
