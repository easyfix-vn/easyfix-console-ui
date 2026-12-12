# 实现 Easyfix 详情页

在 `{project_path}` 实现 `{entity_name}` 详情页，需求为 `{requirements}`。字段、关系和操作见 `{entity_fields_relations_actions}`。沿用 `{data_contract}` 和 `{host_and_route}`。

可用时读取 `$easyfix-console-ui`。核对已安装的 `@easyfix/console-ui` 公开类型，沿用宿主主题和翻译。

- 通过独立路由的记录 ID 加载 `EasyDetailPage`。切换 ID 时忽略旧响应，记录失效或无权限时提供返回入口。
- `back` 与 `title` 同行，显示记录名或编号，`status` 标明状态。摘要放 `summary`，正文用 `EasyPageSection` 分区、`DataList` 排列字段。保留 `0` 和 `false`。
- 整条记录的操作放 `actions`，分区编辑放 `EasyPageSection.actions`。短编辑用 `EasyDrawer`，失败保留草稿，成功同步详情和列表。
- 模态编辑设置 `closeOnBackdropClick={false}`、`closeOnEscape={false}`、`closeOnSwipe={false}`，仅允许取消、显式关闭或保存成功退出。

验证直达、刷新、切换记录、长字段换行、失败重试与返回列表后的筛选、排序和分页。运行项目适用的检查，说明结果和未验证项。

[完整记录](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/examples/detail?id=EF-20261001) · [列表预览](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/examples/search-table?preview=EF-20261001)
