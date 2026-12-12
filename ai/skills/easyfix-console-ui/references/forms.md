# 表单、提示与操作 / Forms and actions

## 字段提示

| 情形 | 放置位置 | 示例 |
| --- | --- | --- |
| 输入格式、路由预估 | 字段的 `FieldDescription`，贴近对应控件 | 派发方式下显示「预计派发至 前台标签机」 |
| 单项校验 | 对应的 `FieldError`，提交失败聚焦第一个无效字段 | 任务名称下显示「请输入任务名称」 |
| 无法继续整个任务 | 表单内的错误状态或 Alert，说明可采取的下一步 | 服务不可用，保留草稿并提供重试 |
| 正常录入 | 标签与控件 | 「纸张规格」已有明确选项时可省略提示 |

将标签、控件、提示和错误放在同一 Field。使用 FieldControl 时复用它的可访问关联。自定义组合控件在实际接收焦点的元素上关联标签及提示 ID，并用 aria-invalid 标记错误。每次更新派发预估只保留当前结果。

## Select

`Select` 默认 `clearable={true}`。用户清空后，单选回传 `null`，多选回传 `[]`。受控表单须写回空值并显示占位文案。必填校验在清空后仍然生效。允许空值的筛选器将空值映射为查询中的“全部”。页长等必须始终有值的视图设置可显式关闭清空。

## 操作区

- 单表单 Drawer 在 `footer` 右侧依次放取消与提交。给正文 form 稳定的 id，footer 使用 `type="submit" form={formId}`。按 Enter 与点击按钮走同一个提交和校验入口。
- Drawer 中每个有独立草稿的 Tab 管理自己的表单。保存和取消位于该 Tab 内，操作只影响当前表单。
- 独立页表单在内容底部放取消与提交，使用 `FormActions` 的透明操作区和简短动词。按钮沿用组件的主次语义色。把提示放在相关字段，把应用级错误放到表单错误区。
- 校验或请求失败时保留草稿，提交期间阻止重复提交，成功后再关闭或返回。

[Field 与表单](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/form/form-field) · [Select](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/form/select) · [Drawer](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/feedback/drawer)
