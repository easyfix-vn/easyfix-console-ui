# 实现 Easyfix 业务标签页

在 `{project_path}` 实现 `{page_name}`，需求为 `{requirements}`。业务标签与内容见 `{tabs_and_content}`，宿主与路由沿用 `{host_and_route}`。

可用时读取 `$easyfix-console-ui`。核对已安装的 `@easyfix/console-ui` 公开类型，沿用宿主主题和翻译。

- 用 `EasyTabPage` 切换同一路由内的业务视图，复用当前工作区页签。传入 `title` 供读屏，需要可见页名时开启 `showTitle`。
- `items` 每项含 `value`、`label`、`content` 和可选的 `disabled`。受控使用 `tabsProps.value` 与 `tabsProps.onValueChange`，非受控使用 `tabsProps.defaultValue`。
- 需要恢复时将选择写入 URL，按权限校验并回退到可用视图。按视图保留查询和草稿，忽略旧请求。共享操作放 `tabsProps.listActions`，独立操作放对应内容区。

验证刷新、返回、禁用项、无可用视图、键盘切换和窄屏长标签。运行项目适用的检查，说明结果和未验证项。

[使用规范](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/console/guide) · [案例与源码](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/console/cases)
