---
name: easyfix-console-ui
description: Build or review React admin pages and components in projects using or explicitly requesting @easyfix/console-ui. Covers host integration, component selection, page templates, forms and overlays.
---

# Easyfix Console UI

先确认用户要实现或检查的范围。核对项目安装的 `@easyfix/console-ui` 版本、包入口导出和类型，参考相邻页面的路由、接口与翻译。示例中的数据和业务规则仅用于演示。

## 按任务选用

| 任务 | 入口与边界 |
| --- | --- |
| 集成与主题 | [主题](references/theme.md) 说明样式、语言、时区和水印的归属。嵌入页沿用宿主。独立后台由应用入口统一配置。 |
| 视觉与交互 | [设计基础](references/foundations.md) 说明圆角、阴影、间距、焦点和动效。沿用组件默认样式。 |
| 工作台与页面 | [页面布局](references/page-layouts.md) 区分工作区路由、页内标签、列表与详情。自定义正文用 `EasyPageContainer`，三个页面模板已包含它。 |
| 列表与筛选 | [搜索](references/search.md) 说明草稿、已提交查询、排序、分页与导出范围。 |
| 录入与校验 | [表单](references/forms.md) 说明字段提示、清空值和提交入口。 |
| 快速查看与编辑 | [抽屉](references/drawers.md) 说明受控关闭、草稿、异步保存与焦点恢复。完整记录使用独立详情路由。 |

只查与当前任务相关的参考。单个组件可在 `references/component-guidance.json` 中按文档路径查找，例如 `routes["/form/select"]`。若直接读取包内 Skill，索引在 `@easyfix/console-ui/ai/component-guidance.json`。用 `components` 确认候选导出，读取对应语言的 `rules`。实际 API 以项目安装版本为准。

## 实现与检查

- 页面从包根按需导入组件，样式只引入一次。嵌入页复用宿主导航和主题。Easyfix 运行态子应用通过 `src/api/` 的共享 `request` 接口访问数据，同步 `zh-CN`、`en-US` 和 `vi`。改动路由清单后运行 `pnpm generate`。
- 模态编辑使用 `EasyDrawer`，同时设置 `closeOnBackdropClick={false}`、`closeOnEscape={false}`、`closeOnSwipe={false}`。只允许显式取消、关闭或保存成功后退出。
- 涉及异步数据时区分首屏、刷新、空结果、失败和无权限。切换记录时忽略旧响应，提交失败保留输入。
- 按任务验证实际容器宽度、键盘操作、深浅主题和受影响的业务状态。运行项目适用的类型检查、测试或构建，说明验证结果及仍缺少的依赖或接口。
