# Modal drawers

Source of truth: `src/components/EasyDrawer/EasyDrawer.tsx` and the package exports. Prefer `EasyDrawer` for a standard editing panel; low-level `EasyDrawerRoot`, `EasyDrawerTrigger`, `EasyDrawerPopup`, and related primitives are available only when custom composition is necessary.

`EasyDrawer` accepts controlled `open` / `onOpenChange`, `title`, `description`, `children`, `footer`, optional `trigger` (a React element), `position`, `width`, `contentClassName`, `showCloseButton`, and dismissal flags. Positions are `right | left | top | bottom`; widths are `sm | md | lg | xl | full`. Do not invent `size`, `visible`, `onClose`, `maskClosable`, or `destroyOnClose` props.

## Easyfix modal convention

Set all three flags explicitly:

```tsx
import { EasyDrawer } from "@easyfix/console-ui";
import type { ReactNode } from "react";

export function ModalPanel({ open, onOpenChange, title, children }: {
  open: boolean; onOpenChange: (open: boolean) => void;
  title: string; children: ReactNode;
}) {
  return <EasyDrawer open={open} onOpenChange={onOpenChange} title={title}
    closeOnBackdropClick={false} closeOnEscape={false} closeOnSwipe={false}>
    {children}
  </EasyDrawer>;
}
```

The library's dismissal defaults are true, so `modal` alone does not implement this project convention. Use an explicit cancel/close button or a completed successful save to close. Never wrap a save button in `EasyDrawerClose`: that would close before validation or an asynchronous save succeeds. Keep validation errors and failed saves visible in the drawer. This convention applies to the requested editing modal, not to `EasyPageLayout` navigation overlays.

## A complete save interaction

Supply translated text and the existing business save operation through props. This example resets when its explicit trigger is clicked, validates, prevents duplicate saves, and keeps the panel open after failure. No endpoint or persistence mechanism is invented.

```tsx
import { useId, useState } from "react";
import { EasyButton, EasyDrawer, Input } from "@easyfix/console-ui";

type Labels = Record<"open" | "title" | "name" | "cancel" | "save" | "required" | "saveFailed", string>;
export function CreateRecordDrawer({ labels, save }: {
  labels: Labels; save: (value: { name: string }) => Promise<void>;
}) {
  const formId = useId();
  const inputId = useId();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function submit() {
    if (saving) return;
    if (!name.trim()) { setError(labels.required); return; }
    setSaving(true);
    setError(null);
    try {
      await save({ name: name.trim() });
      setOpen(false);
    } catch {
      setError(labels.saveFailed);
    } finally {
      setSaving(false);
    }
  }
  return <>
    <EasyButton onClick={() => { setName(""); setError(null); setOpen(true); }}>{labels.open}</EasyButton>
    <EasyDrawer open={open} onOpenChange={(next) => { if (!saving) setOpen(next); }}
      title={labels.title} width="md" showCloseButton={!saving}
      closeOnBackdropClick={false} closeOnEscape={false} closeOnSwipe={false}
      footer={<>
        <EasyButton variant="outline" disabled={saving} onClick={() => setOpen(false)}>{labels.cancel}</EasyButton>
        <EasyButton type="submit" form={formId} loading={saving}>{labels.save}</EasyButton>
      </>}>
      <form id={formId} className="space-y-3" onSubmit={(event) => { event.preventDefault(); void submit(); }}>
        <label htmlFor={inputId} className="text-sm font-medium">{labels.name}</label>
        <Input id={inputId} value={name} disabled={saving}
          aria-invalid={Boolean(error)} aria-describedby={error ? `${inputId}-error` : undefined}
          onChange={(event) => setName(event.target.value)} />
        {error && <p id={`${inputId}-error`} role="alert" className="text-sm text-destructive-foreground">{error}</p>}
      </form>
    </EasyDrawer>
  </>;
}
```

Adapt validation and server error presentation to the application's existing form/error conventions. Verify outside clicks, Escape, and swipes leave the modal open; cancel/close work; failures preserve inputs; success updates the owning page before or while closing. Avoid resetting an open dirty form merely because a parent rerenders or background data refreshes.
