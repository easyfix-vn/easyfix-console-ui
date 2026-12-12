# 实现 Easyfix 搜索表格页

在 `{project_path}` 实现 `{page_name}`，需求为 `{requirements}`。按 `{data_contract}` 接入数据，筛选、列和操作见 `{filters_columns_actions}`。数据模式为 `{remote_or_local_demo}`。

可用时读取 `$easyfix-console-ui`。核对已安装的 `@easyfix/console-ui` 公开类型，沿用宿主主题和翻译。

- 给 `EasySearchTablePage` 传 `title` 和 `tableProps`。标题默认供读屏，按需开启 `showTitle`。内置 `EasySearchTable` 已含筛选、结果和分页。
- 用 `columns`、`searchFields` 定义结果与条件。查询和重置跟随字段。按需求和权限添加操作，新增与批量放 `toolbarStart`，刷新等结果工具放 `toolbarEnd`。
- 首屏主动加载，`onSearch(params)` 替换已提交查询。表格内部管理草稿，`values/onValuesChange` 仅供独立 `EasySearchForm` 使用。翻页沿用已提交条件。
- 先筛选排序再分页，`data` 传当前页，`total` 传匹配总数。同步 `page`、`pageSize`，查询或排序变化回到首页。按需通过 `onSort` 接入全量排序。
- 无导出需求或权限时设置 `showExport={false}`。内置 CSV 只覆盖传入行，全量导出走业务接口。仅按需接入预览、独立详情和 URL 恢复。

验证重置、手动模式草稿翻页、空状态、失败重试、窄屏滚动及已启用的操作。运行相关检查，报告结果和未验证项。

[列表](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/examples/search-table) · [快速查看](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/examples/search-table?preview=EF-20261001) · [完整详情](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/examples/detail?id=EF-20261001)
