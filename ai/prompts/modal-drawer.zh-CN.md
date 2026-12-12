# 实现 Easyfix 模态编辑抽屉

在 `{project_path}` 为 `{entity_name}` 实现 `{requirements}`。字段和校验见 `{fields_and_validation}`，保存沿用 `{save_contract}`，所属页面与入口见 `{trigger_and_owner_page}`。

可用时读取 `$easyfix-console-ui`。核对已安装的 `@easyfix/console-ui` 公开类型，沿用宿主主题和翻译。

- 所属页控制 `EasyDrawer` 的 `open`、`onOpenChange`、记录和草稿。切换记录时重新初始化，刷新保留未保存输入。
- 模态编辑同时设置 `closeOnBackdropClick={false}`、`closeOnEscape={false}`、`closeOnSwipe={false}`。仅通过取消、显式关闭或保存成功退出。
- 单表单在 `footer` 放取消与提交，提交按钮用 `form` 关联正文表单。多表单按 Tab 隔离草稿。页签内取消或保存成功只清当前草稿，明确放弃整屉时才清全部。字段错误使用 `FieldError`。
- 保存按钮放在 `EasyDrawerClose` 外。阻止重复提交，失败保留输入，成功更新所属页。保持挂载到 `onOpenChangeComplete(false)` 后再清理，恢复触发器焦点。

验证遮罩、Escape、滑动、取消、错误重试、成功更新、再次打开和窄屏页脚。运行项目适用的检查，说明结果和未验证项。

[快速查看与编辑](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/examples/search-table?preview=EF-20261001) · [完整记录](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/examples/detail?id=EF-20261001)
