# 用 Easyfix Console UI 构建项目界面

在 `{project_path}` 实现 `{requirements}`。项目形态为 `{standalone_workbench_or_embedded_page}`，路由与接口沿用 `{existing_contracts_or_inspect_project}`。

可用时读取 `$easyfix-console-ui`。核对已安装的 `@easyfix/console-ui` 公开类型，沿用宿主主题和翻译。

- 嵌入页复用宿主导航、主题和语言。独立后台用 `EasyPageLayout`，`sidebar` 放 `EasyNavigationMenu`，`header` 放受控 `EasyWorkspaceTabs`。菜单、页签与正文由授权路由驱动。
- 页内切换用 `EasyTabPage`，搜索列表用 `EasySearchTablePage`。两者必传 `title`，独立入口需要可见页名时设 `showTitle`。完整记录用 `EasyDetailPage`，自定义正文用 `EasyPageContainer`。
- 样式引入一次。复用布局内边距、语义色、圆角和阴影。宽表局部滚动。按需加载页面和重型示例。
- 数据请求沿用项目适配层。Easyfix 运行态子应用使用 `src/api/` 和共享 `request`，同步 `zh-CN`、`en-US`、`vi`，改路由清单后执行 `pnpm generate`。
- 模态编辑设置 `closeOnBackdropClick={false}`、`closeOnEscape={false}`、`closeOnSwipe={false}`，仅允许取消、显式关闭或保存成功退出。

验证路由恢复、加载、空结果、失败与无权限，以及窄屏、键盘和深浅主题。运行项目适用的检查，说明结果和未验证项。

[使用规范](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/console/guide) · [案例与源码](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/console/cases)
