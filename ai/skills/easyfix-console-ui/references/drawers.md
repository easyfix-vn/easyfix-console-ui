# 快速查看与编辑 / Preview and editing

快速查看与短编辑在同一个 `EasyDrawer` 内切换，保留列表位置和原页签。完整记录用独立 `EasyDetailPage`，列表默认不挂右侧详情。

[快速查看 / Preview](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/examples/search-table?preview=EF-20261001) · [完整记录 / Detail](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/examples/detail?id=EF-20261001)

受控抽屉保持挂载，传入 `open={open}`。关闭时保留当前记录，在 `onOpenChangeComplete` 收到 `false` 时清理数据、恢复焦点或跳转。不要通过父级条件渲染立即卸载抽屉。

## Ownership and dismissal

- Keep the parent list mounted and preserve its filters, sort, page and scroll position. Only add a `preview` ID to the URL when shareable previews are required. Remove that parameter if present and restore trigger focus on close. For missing or forbidden records provide a safe exit.
- Control `EasyDrawer` with `open` and `onOpenChange`. Show a task title in the header. An optional `description` is for assistive technology. Put one concise hint beside the field it explains. Optional `trigger` accepts a React element. `position` supports `right | left | top | bottom` and `width` supports `sm | md | lg | xl | full`.
- Switch preview and edit in one drawer. For modal editing set `closeOnBackdropClick={false}`, `closeOnEscape={false}` and `closeOnSwipe={false}`. The defaults allow dismissal. Read-only previews and navigation overlays keep their own dismissal behavior.
- Initialize on a new record and retain unsaved input during background refresh. Exit on cancel, explicit close or successful save. Keep Save outside `EasyDrawerClose` so validation and API errors stay visible. Disable duplicate submissions. On success, update the parent and any cached record without changing routes unless the task calls for navigation.

多 Tab 抽屉将 EasyTabContainer 的 navigation 变体直接放在 EasyDrawer 内。让组件提供通栏标签与统一正文内边距，字段与标题对齐。

## Form actions

- 单表单在 `footer` 放取消与提交，用 `form` 属性关联正文表单。字段错误就近反馈。见[表单约定](forms.md)。
- 多个独立表单在父层按 Tab 保存草稿。切换时保留输入，页签内的取消或保存成功只重置当前草稿，即使操作随后关闭抽屉，也保留其他页签的草稿。
- 示例中仅标题栏的关闭按钮表示放弃整个抽屉的草稿。记录退出原因，在 `onOpenChangeComplete(false)` 后按范围清理。提交失败保留当前输入和错误。

[单表单新增](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/console/cases?case=create-drawer) · [多 Tab 新增](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/console/cases?case=create-drawer-tabs)

## Modal save

Pass translated labels and an existing save operation. Verify backdrop, Escape, swipes, focus return, cancel, failed saves, repeated submissions and reopening.

```tsx
import { useId, useRef, useState } from "react";
import { EasyButton, EasyDrawer, Field, FieldError, FieldLabel, Input } from "@easyfix/console-ui";

type Labels = Record<"open" | "title" | "name" | "cancel" | "save" | "required" | "saveFailed", string>;
export function CreateRecordDrawer({ labels, save }: {
  labels: Labels; save: (value: { name: string }) => Promise<void>;
}) {
  const formId = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function submit() {
    if (saving) return;
    if (!name.trim()) { setInvalid(true); nameRef.current?.focus(); return; }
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
    <EasyButton onClick={() => { setName(""); setInvalid(false); setError(null); setOpen(true); }}>{labels.open}</EasyButton>
    <EasyDrawer open={open} onOpenChange={(next) => { if (!saving) setOpen(next); }}
      title={labels.title} width="md" showCloseButton={!saving}
      closeOnBackdropClick={false} closeOnEscape={false} closeOnSwipe={false}
      footer={<>
        <EasyButton variant="outline" disabled={saving} onClick={() => setOpen(false)}>{labels.cancel}</EasyButton>
        <EasyButton type="submit" form={formId} loading={saving}>{labels.save}</EasyButton>
      </>}>
      <form id={formId} noValidate className="space-y-3" onSubmit={(event) => { event.preventDefault(); void submit(); }}>
        <Field name="name" invalid={invalid}>
          <FieldLabel>{labels.name}</FieldLabel>
          <Input ref={nameRef} value={name} disabled={saving} required
            onChange={event => { setName(event.target.value); setInvalid(false); }} />
          {invalid && <FieldError match>{labels.required}</FieldError>}
        </Field>
        {error && <p role="alert">{error}</p>}
      </form>
    </EasyDrawer>
  </>;
}
```
