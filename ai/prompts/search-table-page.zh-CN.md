# 实现 Easyfix 搜索表格页面

请在 `{project_path}` 实现 `{page_name}`：`{requirements}`。
数据与接口契约：`{data_contract}`；搜索字段、列、操作：`{filters_columns_actions}`；模式：`{remote_or_local_demo}`。

可用时使用 `$easyfix-console-ui` Skill；我的明确需求优先。先核对当前安装版本、导出类型、项目 API 适配层和相近页面，禁止猜 API 或编造服务地址。

1. 使用 `EasySearchTablePage`，以 `title` 和 `tableProps` 配置页面。它已包含页面容器和表格搜索栏；不要另加重复的 `EasyPageContainer`、搜索 Form 或外层卡片。真正独立的筛选场景才直接使用 `EasySearchForm`。
2. `tableProps` 必须按实际类型提供 `columns`、`searchFields`、`data`、`total`、`page`、`pageSize`、`onSearch`。列用 `key`、`headerKey` 和可选 `render(value, record)`；筛选字段用 `key`、`labelKey`、`type`，支持 `input/select/dateRange/custom`。不要假设存在 `request`、`pagination`、`rowKey`、`onAdd` 或 `onRowClick`。
3. 默认 `searchMode="auto"`，文本输入失焦/Enter 查询，选择类控件变化查询；需要点击确认才应用草稿时用 `manual`。保留组件内部的节流、默认值、折叠和容器列数逻辑，不再在页面复制一套。
4. 父级维护数据和分页，显式安排首次加载。把 `onSearch` 的完整参数当作新查询，避免盲目合并旧过滤条件而破坏重置。分页保留已提交条件，不将 manual 草稿提前应用；快速变更和异步响应需保持最终查询一致。
5. 远程数据使用现有 API 适配层，处理 loading、错误/重试、空结果和过期响应；不重复添加造成双请求的 effect。本地示例先筛选再切页，并明确其演示数据性质。内置排序只作用于提供的数据；内置导出只导出提供的行，不能宣称自动完成全量远程排序/导出。
6. 工具操作使用 `toolbarActions`，行操作放列 `render`，自定义空态可用 `renderEmptyContent({ view, searchValues, reset })`。如需选中记录联动右侧详情，用业务状态与真实操作回调实现，不造未支持的行选择属性。
7. 独立 Form 的受控值需 `values` + `onValuesChange`。Reset 通知默认值后只调用 `onReset` 或默认 `onSearch` 之一；提供 `onReset` 就自行承担重置查询，不能再叠加重复调用。保留 custom 的 `null/false/0`。
8. 嵌入现有基座时只实现内容页；完整工作台才使用 `EasyPageLayout` 与 rail、三级菜单、workspace tabs，并联动 aside。保留紧凑密度，按实际容器适配搜索项、操作区、分页和表格滚动。
9. 使用语义主题 token；primary 当前 `#f18a38`，页面不硬编码。复用样式入口和项目 i18n，Easyfix 运行态同步三语。宿主统一控制 theme/locale；不要在嵌入页新增写全局 `<html>` 的 `ConfigProvider`，局部翻译可用 `EasyI18nProvider`，`prefix` 不隔离 CSS。
10. 新建/编辑模态 Drawer 必须使用库组件并显式设置三个关闭开关为 false：`closeOnBackdropClick`、`closeOnEscape`、`closeOnSwipe`。只在取消/关闭或保存成功后退出，失败保留输入。

完成实现并验证搜索、清空/重置、分页、每页条数、已提交条件与草稿、空/错/加载状态，以及深浅主题和窄容器。运行适用的类型检查、测试和构建，列出修改文件与结果。本模板不额外授权本机安装 Skill、commit/push、发包或部署；已有明确授权仍有效。
