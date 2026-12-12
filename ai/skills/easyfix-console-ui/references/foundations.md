# 控制台设计基础

| 项目 | 使用规范 |
| --- | --- |
| 圆角 | 在文档根设置 `--radius`（默认 0.4rem），让 Portal 浮层也继承。Button、EasyButton、输入框、菜单和 Popover 为 1 倍（`rounded-lg`），普通 Badge 各尺寸为 0.8 倍（`rounded-md`），Card、Dialog、EasyDialog、AlertDialog 为 1.8 倍（`rounded-2xl`）。拼接操作仅保留外侧圆角，贴边面板按方向处理边角。 |
| 阴影 | `--easy-shadow-surface` 用于常规描边控件和 Card（含 EasyPageSection），`--easy-shadow-popup` 用于菜单与 Popover，`--easy-shadow-modal` 用于 Dialog 与 Drawer。EasySearchTable 等平面容器使用细边框，无外阴影。颜色随主题切换。 |
| 间距 | 以 4px 为单位，图标和文字间隔 6–8px，字段间距 12–16px。桌面工作区顶栏 44px、页签 36px；触屏轨道及标签高 48px / 44px。业务导航高 48px，标签高 44px，左右内距 16px。 |
| 布局 | 复用宿主宽度。根据可用容器宽度切换布局，分栏小于 640px 时上下排列。宽表和过长 TagView 使用 ScrollArea；表单、分页与账户入口留在滚动区外。 |
| 光标 | 可用的单选、复选、关联标签、选择卡片和展开按钮使用 pointer。文本输入保留 text。禁用项使用禁用态光标并停止激活。 |
| 动效 | 按钮、菜单和可选行复用组件库的悬停过渡。交互时长由 `--easy-motion-hover-duration` 管理（默认 150ms），缓动由 `--easy-motion-hover-ease` 管理（默认 ease-out）。背景色、文字色和阴影在移入和移出时平滑变化。减少动态效果模式下直接显示目标状态。Drawer 和浮层沿用各自的入退场时序。 |
| 图标 | 使用 Lucide，同组大小和线宽一致。普通操作图标 16px，装饰图标 `aria-hidden`，纯图标按钮提供操作名称。 |
| 可访问性 | 校验正文 4.5:1、控件边界及焦点 3:1 的对比度目标；选中状态同时使用形状、指示线或语义。独立命中区至少 24px，触屏导航优先 44px。检查键盘、320px、深色和强制颜色模式。 |

搜索表单的标签贴近控件边缘，默认右对齐。表单操作使用通用按钮。单表单新增抽屉的提交按钮用 `form` 指向正文表单；多类型新增在当前 Tab 内提交，按类型分别保存草稿和字段错误。

## 浮层与反馈

- 菜单、Popover、Tooltip 使用宿主的浮层阴影。长说明和长选项应在可用宽度内折行或滚动。用触发器靠近窗口边缘的情况验证菜单方向、键盘退出和焦点返回。
- 对话框和抽屉为关闭按钮保留空间。短窗口下正文可滚动，操作按钮保持可达。关闭按钮的无障碍名称沿用当前语言。
- 信息、成功、警告和错误继续使用各自的语义色，并配文字或图标。实心标记沿用宿主 `--primary`，链接和选中文字使用 `text-primary`。为进度条提供任务名称。未知进度保持可见，减弱动态时提供静态状态。

[设计基础与示例](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/console/foundations)
