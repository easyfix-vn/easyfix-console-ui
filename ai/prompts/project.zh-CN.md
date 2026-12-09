# 用 Easyfix Console UI 构建项目界面

请在 `{project_path}` 实现以下界面需求：`{requirements}`。
目标形态：`{standalone_workbench_or_embedded_page}`；已有路由/接口约定：`{existing_contracts_or_inspect_project}`。

若可用，请使用 `$easyfix-console-ui` Skill；即使没有安装 Skill，也按以下要求完成实际代码与验证。我的明确需求优先于模板默认值。

1. 先检查项目说明、已安装 `@easyfix/console-ui` 的版本/类型导出、邻近页面、路由、API 层和样式入口。按实际 API 实现，不凭其他 UI 库的经验猜 props；缺少契约时先找项目中的真源。
2. 优先使用库已有组件：按钮、表单控件、卡片、菜单、标签页、表格、Drawer；不要用新的 UI 库或手写 CSS 重造已有控件。保持 React/TypeScript 与现有项目约定，不做无关迁移。
3. 普通页面使用 `EasyPageContainer`；业务 Tab、搜索表格、详情页分别使用 `EasyTabPage`、`EasySearchTablePage`、`EasyDetailPage`，这些组件已包含页面容器，避免重复包装与标题。
4. 仅完整工作台使用 `EasyPageLayout` + `EasyNavigationRail` + `EasyNavigationMenu` + `EasyWorkspaceTabs`，必要时配合 `EasyContextPanel`。嵌入现有基座时不要重复 rail、侧栏、全局头部或工作区页签。若确实需要在已有 `<main>` 内放工作台，用 `contentAs="div"` 避免嵌套 main。
5. 工作台保持紧凑密度 `density="compact"`。菜单用递归 `children` 表达三级结构；同一活动路由/页面 key 联动菜单、工作区页签、正文和右侧上下文。处理关闭活动页签后的回退及无选中记录状态，不伪造不存在的选择 props。
6. 复用主题语义 token，如 `bg-background`、`text-foreground`、`bg-card`、`text-muted-foreground`、`border-border`、`text-primary`。当前 primary 为 `#f18a38`，页面不要硬编码该色或另外造配色。保留已有圆角、字号和紧凑间距。
7. 复用样式入口，避免重复加载已发布样式与同一组件源码生成的样式。`ConfigProvider` 会修改全局 `<html>` 的主题与语言，只由单一宿主控制；嵌入页不要另挂冲突的 provider。局部内置文案可用 `EasyI18nProvider`；`prefix` 不提供 CSS 隔离。
8. 使用项目现有 i18n。Easyfix 运行态项目同步 `zh-CN`、`en-US`、`vi`；其他项目遵循其明确语言范围。API 调用放在现有适配层；Easyfix 子应用使用 `src/api/` 和共享 `request`，菜单改 manifest 后生成，勿手改生成文件。
9. 搜索表格保持集成的 `EasySearchForm`，不要重复造一套搜索栏；仅独立筛选场景直接使用 `EasySearchForm`。按照实际契约处理首次加载、搜索、重置、分页、加载/空/错误状态和异步结果。
10. 若有模态编辑 Drawer，使用 `EasyDrawer`，显式设置 `closeOnBackdropClick={false}`、`closeOnEscape={false}`、`closeOnSwipe={false}`。仅取消/关闭或保存成功后退出；校验/保存失败保留输入并展示错误。
11. 验证核心交互、键盘操作、深浅主题与实际容器宽度；重点看 320、768、1024、1440 像素及窄嵌入区。保持输入可用、表格可滚动、标签页可访问，不以浏览器视口代替容器宽度。

直接完成授权范围内的实现，运行项目适用的类型检查、测试和构建，说明修改文件、关键交互和未验证部分。本模板不额外授权本机安装 Skill、commit/push、发包或部署；已有明确授权仍有效。
