# 实现 Easyfix 模态编辑 Drawer

请在 `{project_path}` 为 `{entity_name}` 实现模态 Drawer：`{requirements}`。
字段与校验：`{fields_and_validation}`；保存契约：`{save_contract}`；打开入口与所属页面：`{trigger_and_owner_page}`。

可用时使用 `$easyfix-console-ui` Skill；我的明确需求优先。先查当前 `@easyfix/console-ui` 版本、真实 props、现有表单与 API 适配层，不猜接口或引入第二套 Drawer。

1. 优先使用 `EasyDrawer`，按真实类型传 `open`、`onOpenChange`、`title`、`description`、`children`、`footer`。`position` 支持 `right/left/top/bottom`，`width` 支持 `sm/md/lg/xl/full`。不要套用 `visible`、`onClose`、`maskClosable`、`destroyOnClose` 等其他库的属性。
2. Easyfix 的模态约定必须显式包含 `closeOnBackdropClick={false}`、`closeOnEscape={false}`、`closeOnSwipe={false}`。仅取消、关闭按钮或保存成功后退出；不能只依赖 `modal` 或组件默认值。保存按钮不能包在 `EasyDrawerClose` 中，否则会在校验/异步保存完成前提前关闭。此约定不要求改动工作台导航覆盖栏的行为。
3. 让所属页面控制打开状态与编辑对象。明确何时初始化表单，不因普通 rerender 或后台刷新覆盖尚未保存的输入；切换编辑对象时确保没有上一个对象的残留。
4. 复用库中的字段、按钮和现有校验机制，使用关联 label、合适的输入类型和可读错误。校验失败留在 Drawer；异步保存有 loading/防重复提交，失败保留草稿并展示真实错误，成功按现有约定刷新所属页/aside后关闭。
5. 保持显式取消/关闭可预测。若保存中禁止关闭，明确禁用相应按钮并在结束后恢复；不要留下没有退出路径的界面。取消不触发保存；长内容与页脚操作在窄屏仍可访问。
6. 沿用紧凑密度与语义主题 token：背景、文字、边框、focus、错误状态均使用现有 token。当前 primary 为 `#f18a38`，页面不硬编码该颜色或重造品牌样式。
7. 复用项目 i18n；Easyfix 运行态同步 `zh-CN`、`en-US`、`vi`，其他项目遵循既有语言范围。不要在 Drawer 内新增控制全局 `<html>` 的 `ConfigProvider`；theme/locale 由宿主统一管理，局部内置文案可用 `EasyI18nProvider`，`prefix` 不隔离 CSS。
8. Drawer 是现有页面内的业务交互，不额外创建应用 rail、三级菜单或工作区标签栏。若目标本来是完整工作台，继续使用已有 `EasyPageLayout` 的页面/选中记录状态联动上下文。

实现并验证：打开/关闭与焦点、外部点击/Escape/滑动均不关闭、取消不提交、校验失败、保存失败、成功更新、重复点击、不同记录与重新打开、深浅主题及窄容器。执行适用的类型检查/测试/构建，给出文件和验证结果。本模板不额外授权安装本机 Skill、commit/push、发包或部署；已有明确授权仍有效。
