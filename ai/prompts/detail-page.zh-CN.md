# 实现 Easyfix 详情页面

请在 `{project_path}` 实现 `{entity_name}` 的详情页：`{requirements}`。
实体字段、关系与操作：`{entity_fields_relations_actions}`；加载/更新契约：`{data_contract}`；宿主与路由：`{host_and_route}`。

可用时使用 `$easyfix-console-ui` Skill；我的明确需求优先于模板默认值。

- 先核对已安装 `@easyfix/console-ui` 的真实导出和类型，复用项目的数据适配层、路由与既有业务组件；不猜 props 或接口。
- 使用 `EasyDetailPage` 的 `title`、`description`、`breadcrumb`、`status`、`actions` 组织标题区；摘要放 `summary`，正文通过 `children` 组合 `EasyPageSection`，相关资料放页面级 `aside`，底部操作可放 `footer`。它已经包含页面容器，不重复包装标题和外壳。
- 按业务阅读顺序分组信息，保持紧凑布局和清晰标题层级；字段使用合适的库组件展示日期、价格、状态、联系方式等，先确认对应 API。未知值与 0/false 区分，不能把缺失值伪装成有效数据。
- 明确加载中、未找到、无权限、错误/重试与正常状态，按真实接口返回支持所需状态。路由记录 ID 改变时更新正文和相关上下文，防止旧响应覆盖新记录。
- 区分页面级 `EasyDetailPage.aside` 与工作台级 `EasyPageLayout.aside`。选择一个信息归属，不在两处重复相同面板；如果使用工作台右栏，让它随当前页面和选中记录联动。
- 嵌入基座时只交付内容页，不重复 rail、全局头部、侧栏或 workspace tabs。仅完整工作台才组合 `EasyPageLayout`、`EasyNavigationRail`、三级 `EasyNavigationMenu`、`EasyWorkspaceTabs` 与 `EasyContextPanel`，默认紧凑密度。
- 沿用语义 theme token 与库组件样式。primary 当前为 `#f18a38`，页面不硬编码品牌色，也不添加无关渐变、重阴影或过大卡片。窄容器时让正文/aside合理重排，长字段不撑破页面。
- 使用项目 i18n；Easyfix 运行态保持 `zh-CN`、`en-US`、`vi` 同步，其他项目遵循现有语言范围。theme/locale 由单一宿主控制；`ConfigProvider` 修改全局 `<html>`，不要在嵌入详情页重复挂载。局部文案可用 `EasyI18nProvider`，`prefix` 不提供 CSS 隔离。
- 如需编辑，用 `EasyDrawer` 并显式设 `closeOnBackdropClick={false}`、`closeOnEscape={false}`、`closeOnSwipe={false}`。取消/关闭不提交，校验或保存失败保留输入，保存成功更新当前详情与上下文后关闭；只使用已有授权的真实业务操作。

完成实际代码，验证记录切换、数据状态、编辑/取消/失败/保存、aside联动、键盘访问、深浅主题和窄容器。运行项目适用的类型检查/测试/构建并报告文件与结果。本模板不额外授权本机安装 Skill、commit/push、发包或部署，已有明确授权仍有效。
