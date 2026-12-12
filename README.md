# Easyfix Console UI

[![npm version](https://img.shields.io/npm/v/@easyfix/console-ui.svg)](https://www.npmjs.com/package/@easyfix/console-ui)
[![GitHub](https://img.shields.io/github/license/easyfix-vn/easyfix-console-ui)](https://github.com/easyfix-vn/easyfix-console-ui)


Easyfix console shared React component library. Components use the `Easy` prefix and match the Easyfix micro frontend stack: React 18, TypeScript, Tailwind CSS 4 and Base UI.

[文档](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/)

## Install

```bash
npm install @easyfix/console-ui
# or
pnpm add @easyfix/console-ui
```

For local development inside `easyfix_3.x`, build the local package from `easyfix_dev/fe` and install it into a host app:

```bash
cd easyfix_dev/fe/easyfix_console_ui
pnpm install
pnpm build
pnpm check:types

cd ../../../easyfix_fe/easy-identity-hub
pnpm add ../../easyfix_dev/fe/easyfix_console_ui
```


## 加载与渲染检查

构建后执行 `pnpm check:bundle`，按公开入口单独打包四个组件。表中 `js` 和 `gzip` 是首屏静态依赖的字节数，`deferred` 是延迟下载的 JS 原始字节数。测量排除 React、ReactDOM 和 CSS。日历面板和列拖拽依赖进入首包时检查会失败。

筛选表格的列定义、行数据和自定义渲染函数保持引用稳定，内容变化时再创建新值。组件会复用未变化的行、卡片和列表项。用 `pnpm test` 验证编辑查询草稿、翻页和切换语言后的行为。

## Usage

Import the styles once in the host application entry file:

```ts
import "@easyfix/console-ui/styles.css";
```

Then import components from the package:

```tsx
import { EasyPageContainer, EasyPageSection, EasyLocaleSwitch } from "@easyfix/console-ui";

export function LanguageSettings({ locale, onChange }: {
  locale: string;
  onChange: (locale: string) => void;
}) {
  return (
    <EasyPageContainer>
      <EasyPageSection title="显示语言">
        <EasyLocaleSwitch value={locale} onChange={onChange} />
      </EasyPageSection>
    </EasyPageContainer>
  );
}
```

## 页面组合

| 使用场景 | 组件和约定 |
| --- | --- |
| 独立工作台 | `EasyPageLayout` 管理可用宽度和滚动。将 `EasyNavigationMenu` 放在 `sidebar`，将 `EasyWorkspaceTabs`（TagView）放在 `header`。 |
| 页面主体 | 使用剩余全部宽度，布局两侧各留 0.75rem（紧凑）或 1.5rem（舒适）。表格内部滚动，表单可在内容区单独限宽。 |
| 工作区背景 | 正文默认 dots，workspaceTexture="none" 可关闭。局部背景用 `TextureOverlay`。表格用内置卡片，其他业务区用 `Card` 或 `EasyPageSection`。 |
| 工作区页签 | 右键或长按目标页签，可刷新、关闭其他、左侧、右侧或全部。宿主用 `onCloseTabs` 一次更新页签和路由，用 `onRefresh` 刷新目标。固定页保留。 |
| 左右分栏 | 平级分类用可搜索的单选行，层级目录用 `EasyTreeSelectPanel`。搜索只过滤左栏，选中后更新右栏结果。窄容器上下排列。 |
| 嵌入页 | 使用 `EasyPageContainer` 或已含容器的 `EasySearchTablePage`、`EasyDetailPage`、`EasyTabPage`。工作区已标明页面时，`EasyTabPage` 从业务标签开始。 |
| 搜索列表 | `EasySearchTablePage` 与 `EasyTabPage` 的 `title` 必填，默认作为读屏标题。独立入口确需可见页名时设 `showTitle`。`EasySearchTable` 将筛选、独立工具栏、表格和分页放在同一面板。 |
| 查看记录 | 点击主标识进入有独立 URL 的 `EasyDetailPage`。快速查看和短编辑使用 `EasyDrawer`，不占用工作台右栏。 |
| 编辑与确认 | 详情保留记录名称与状态，创建或编辑表单保留任务标题，保存和取消放在表单操作区。复杂录入使用 `Steps`，短确认使用 `EasyDialog`。校验失败保留输入，成功后同步列表和详情。 |

### 独立页面、Drawer 与表单

统一的圆角、阴影、间距、布局、光标、动效、图标和可访问性约定见[设计基础](ai/skills/easyfix-console-ui/references/foundations.md)。右侧工作区的平级分类与层级选择共用 `EasyTreeSelectPanel`，业务页签与 TagView 分别管理页内视图和路由。

| 场景 | 组件与操作 |
| --- | --- |
| 独立详情和录入页 | `back` 放按钮样式的返回操作，右侧紧邻 `title`，`actions` 留给当前记录。编号、属性和业务说明放在正文。页面至少填满工作区可用高度，长内容在正文滚动。 |
| 单表单 Drawer | 标题栏显示任务名。取消、提交依次放在 `footer` 右侧。正文表单设 id，提交按钮使用 `type="submit" form={formId}`。 |
| 分 Tab 编辑 | 每个 Tab 的表单在本页签保存和取消。字段、草稿、校验和提交都按表单管理。 |
| 提示与校验 | `FieldDescription` 放紧贴字段的一句提示或预估结果，`FieldError` 放该字段的错误。阻断整个任务的问题使用表单级反馈。操作行使用透明背景和简短按钮文案。 |
| 选择器 | `Select` 默认支持清空。受控单选写回 `null`，多选写回 `[]`，必填字段按正常提交校验。 |

### 搜索、分页与返回

1. 筛选字段按使用频率排列。独立表单用 `collapseThreshold`、组合表格用 `searchCollapseThreshold` 控制首屏字段数（默认 5）。收起保留已填条件。手机单列表格支持标签与输入同行。容器小于 640px 时输入与查询按钮高 36px，其余为 32px。下方表格工具栏左侧 `toolbarStart` 放新增、导入或批量操作，右侧 `toolbarEnd` 放刷新等结果工具，随后为内置视图、导出与列设置。单条操作跟随所在行。
2. 用 `onSearch` 提交的完整参数替换旧查询。区分未提交草稿和已生效筛选。筛选与排序先于分页，`data` 传当前页，`total` 传匹配总数。
3. 重新查询、重置、换页长或改变排序都回到第 1 页。保留筛选、排序和分页参数，详情返回时恢复原查询。明确导出当前页还是全部匹配记录。
4. 加载、首次使用、无匹配、失败和无权限分别提供反馈。检查键盘操作、返回焦点、320px 窄屏和嵌入容器，只有超宽的表格横向滚动。

[控制台使用规范](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/console/guide) · [完整案例与工程下载](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/console/cases)

[工作台示例](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/general/layout) · [搜索列表](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/pages/search-table) · [模态抽屉](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/feedback/drawer)

库构建将旗帜 SVG 放在 `dist/flags/`。通过打包器引入 `@easyfix/console-ui/styles.css` 即可。直接部署 CSS 时一并保留相邻的 `flags/` 目录。

## Components

### Halo 与图片上传

| 场景 | 组件与用法 |
| --- | --- |
| 搜索入口 | [HaloSearch](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/form/halo-search) 的 `onSearch` 处理提交。`onClear` 可取消待完成请求并恢复结果。 |
| 表单字段 | [HaloInput / HaloTextarea](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/form/halo-input) 沿用输入框的事件、字段标签和校验约定。 |
| 主要操作 | [HaloButton](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/general/halo-button) 在异步提交时使用 `loading`。 |
| 重点摘要 | [HaloCard](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/data/halo-card) 与现有的 CardHeader、CardContent 和 CardFooter 组合。 |
| 通知 | [Message](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/feedback/message) 提供 `toastManager.add({ type: "halo", title })`，沿用应用的 ToastProvider。 |
| 上传 | [ImageUpload](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/form/image-upload) 的缩略图、链接输入与尺寸说明独立排版。应用的 `onUpload` 返回可持久化的 URL。 |

### EasyPageContainer

| Prop | Type | Description |
| --- | --- | --- |
| `children` | `ReactNode` | Page content |
| `className` | `string` | Root class name |
| `contentClassName` | `string` | Content wrapper class name |
| `header` | `ReactNode` | Header slot |
| `footer` | `ReactNode` | Footer slot |

### EasyTreeSelectPanel

| Prop | Type | Description |
| --- | --- | --- |
| `treeData` | `EasyTreeNode[]` | Tree source data |
| `selected` | `string` | Selected node id |
| `onSelect` | `(node) => void` | Selection callback |
| `searchActions` | `ReactNode` | Search and add button slot |
| `actions` | `ReactNode` | Right side content/action slot |
| `renderItem` | `(node, state) => ReactNode` | Custom tree node renderer |

### EasyButton

| Prop | Type | Description |
| --- | --- | --- |
| `variant` | `default \\| secondary \\| destructive \\| destructive-outline \\| outline \\| ghost \\| link` | Visual style |
| `size` | `default \\| xs \\| sm \\| lg \\| xl \\| icon*` | Button size |
| `loading` | `boolean` | Shows loading spinner and disables the button |
| `disabled` | `boolean` | Disables the button |

### EasyButtonGroup

| Prop | Type | Description |
| --- | --- | --- |
| `orientation` | `horizontal \\| vertical` | Group direction |
| `attached` | `boolean` | Merge adjacent button borders |

### EasyIcons

Re-exports `lucide-react` and includes `EasyfixLogoIcon` and `EasyConsoleIcon`.

### EasyLocaleSwitch

| Prop | Type | Description |
| --- | --- | --- |
| `value` | `string` | Current locale |
| `onChange` | `(locale) => void` | Locale change callback |
| `locales` | `EasyLocaleOption[]` | Locale options |
| `showLabel` | `boolean` | Show text label next to the flag |

Flags use `flag-icons` classes, not emoji. Default mapping: `vi -> vn`, `zh-CN -> cn`, `en-US -> gb`.

### EasyTabContainer

| Prop | Type | Description |
| --- | --- | --- |
| `items` | `EasyTabItem[]` | Tab labels and content |
| `variant` | `default \\| underline` | Tab list style |
| `defaultValue` | `string` | Initial tab |

Low-level exports are also available: `EasyTabs`, `EasyTabsList`, `EasyTabsTrigger`, `EasyTabsContent`.

### EasyDrawer

| Prop | Type | Description |
| --- | --- | --- |
| `trigger` | `ReactNode` | Trigger element |
| `title` | `ReactNode` | Header title |
| `description` | `ReactNode` | Accessible description for screen readers |
| `footer` | `ReactNode` | Footer slot |
| `position` | `right \\| left \\| top \\| bottom` | Drawer placement |

Low-level exports are also available for custom composition: `EasyDrawerRoot`, `EasyDrawerTrigger`, `EasyDrawerPopup`, `EasyDrawerClose`, `EasyDrawerPrimitive`.

## AI Agent 使用规范

包内 `ai/` 提供与公开 API 对齐的 Skill、参考规范和中英文 Prompt：

- [Skill 入口](ai/skills/easyfix-console-ui/SKILL.md) 与[组件索引](ai/component-guidance.json)按任务提供选型、API 和交互规则。
- [项目 Prompt（中文）](ai/prompts/project.zh-CN.md) / [Project prompt (English)](ai/prompts/project.en-US.md)。
- [文档使用规范](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/ai/skills) / [Prompt 模板](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/ai/prompts)。

在包含 `ai/` 目录的安装版本中，可将整个 Skill 复制到项目约定的 Agent 目录，保留相对引用：

```bash
mkdir -p .agents/skills
cp -R node_modules/@easyfix/console-ui/ai/skills/easyfix-console-ui .agents/skills/
cp node_modules/@easyfix/console-ui/ai/component-guidance.json .agents/skills/easyfix-console-ui/references/
```

在支持 Skill 的 Agent 中使用 `$easyfix-console-ui`。其他 Agent 可直接读取 `SKILL.md` 或复制相应 Prompt。规范不能替代用户需求，也不授权额外发布操作。

## 发布

提交版本前运行 `pnpm install --frozen-lockfile --strict-peer-dependencies` 和 `pnpm check:release`。后者检查 ESLint、单测、构建、公开类型、首屏依赖及 npm 实际打包清单。运行 `npm pack` 可生成本地安装包，供文档站独立验证。

预编译的 `styles.css` 包含组件样式、动效和相对路径的旗帜资源。使用该入口无需为组件包单独安装 Tailwind、tw-animate-css 或 flag-icons。项目自行编译工具类时，按项目需要安装 Tailwind CSS 4。自定义宿主主题时，实心主色背景上的文字和图标使用白色 `--primary-foreground`，悬停与按下分别使用 `--primary-hover` 和 `--primary-active`。

GitHub Actions 通过 npm Trusted Publishing（OIDC）发布，不需要 `NPM_TOKEN`。在 npm 包设置的 Trusted Publisher 中配置：

- Provider：GitHub Actions。
- Organization or user：`easyfix-vn`。
- Repository：`easyfix-console-ui`。
- Workflow filename：`publish.yml`，Environment 留空。
- 允许直接 `npm publish`。

更新包版本后推送对应的 `v*` 标签即可发布。工作流会校验标签与 `package.json` 版本一致，执行测试和构建后发布。

若标签已推送但发布失败，先将工作流修复提交到 `main`，再到 Actions → Publish to npm → Run workflow，选择 `main` 并填写待发布版本（如 `0.3.15`）。该入口仅允许从 `main` 发布，且校验输入版本；无需移动已存在的标签。
