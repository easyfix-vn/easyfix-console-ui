# 实现 Easyfix 业务 Tab 页面

请在 `{project_path}` 实现 `{page_name}`：`{requirements}`。
业务标签页及各自内容：`{tabs_and_content}`；当前宿主/路由：`{host_and_route}`。

可用时使用 `$easyfix-console-ui` Skill。我的明确需求优先于以下默认约定。

- 先核对已安装 `@easyfix/console-ui` 的导出、类型和项目示例。使用真实组件 API，不猜测同名库的 props。
- 使用 `EasyTabPage`，传 `title` 和 `items`；每项为 `{ value, label, content, disabled? }`。它已经组合 `EasyPageContainer` 和页头，不再重复包页面壳或标题。
- 需要受控标签时，通过 `tabsProps={{ value, onValueChange }}` 管理；默认标签可用 `tabsProps.defaultValue`。按当前路由约定决定是否同步 URL，处理无效/禁用标签和刷新后的状态。
- 将业务标签与工作台打开页面的标签分开。`EasyWorkspaceTabs` 的 `{ key, label }` 数据不直接用于 `EasyTabPage.items`。只有完整工作台才组合 `EasyPageLayout`、rail、三级递归菜单与 workspace tabs；嵌入基座页不重复这些壳层。
- 页头使用真实的 `description`、`breadcrumb`、`actions`、`status` 插槽。正文优先库组件和 `EasyPageSection`；每个标签提供所需加载、空、错误与正常状态，避免只做不可交互占位。
- 若完整工作台需要右侧上下文，让它跟随活动页/选中记录更新；不要复制另一套独立选择状态。保持紧凑密度；长标签在有限容器内可横向访问，正文不产生整页横溢。
- 沿用语义主题 token 和现有组件样式。primary 当前为 `#f18a38`，不要在页面硬编码色值或新造主题。使用项目 i18n；Easyfix 运行态同步 `zh-CN`、`en-US`、`vi`，其他项目按其语言范围。
- 宿主统一控制 theme/locale。`ConfigProvider` 写全局 `<html>`，不要在嵌入标签内容中重复挂载；需要局部内置翻译时使用 `EasyI18nProvider`，不要把 `prefix` 当 CSS 隔离。
- 如标签内存在模态编辑 Drawer，使用库组件并把 `closeOnBackdropClick`、`closeOnEscape`、`closeOnSwipe` 同时设为 `false`；仅显式取消/关闭或保存成功后退出。

完成代码并验证标签切换、键盘导航、所需路由同步、深浅主题和窄容器布局，执行项目适用的类型检查/测试/构建。给出修改文件及验证结果，说明尚未接通的真实接口；不要虚构成功状态。本模板不额外授权安装本机 Skill、commit/push、发包或部署，已有明确授权仍有效。
