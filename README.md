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

cd ../../../easyfix_fe/easy-identity-hub
pnpm add ../../easyfix_dev/fe/easyfix_console_ui
```


## Usage

Import the styles once in the host application entry file:

```ts
import "@easyfix/console-ui/styles.css";
```

Then import components from the package:

```tsx
import {
  EasyButton,
  EasyLocaleSwitch,
  EasyPageContainer,
} from "@easyfix/console-ui";

export function Example() {
  return (
    <EasyPageContainer header={<h1>Console</h1>}>
      <EasyButton loading={false}>Submit</EasyButton>
      <EasyLocaleSwitch
        value="vi"
        onChange={(locale) => console.log(locale)}
      />
    </EasyPageContainer>
  );
}
```

## Components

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
| `description` | `ReactNode` | Header description |
| `footer` | `ReactNode` | Footer slot |
| `position` | `right \\| left \\| top \\| bottom` | Drawer placement |

Low-level exports are also available for custom composition: `EasyDrawerRoot`, `EasyDrawerTrigger`, `EasyDrawerPopup`, `EasyDrawerClose`, `EasyDrawerPrimitive`.

## AI Agent 使用规范

包内 `ai/` 提供与公开 API 对齐的 Skill、参考规范和中英文 Prompt：

- [Skill 入口](ai/skills/easyfix-console-ui/SKILL.md)：主题、页面组合、搜索和模态抽屉约定。
- [项目 Prompt（中文）](ai/prompts/project.zh-CN.md) / [Project prompt (English)](ai/prompts/project.en-US.md)。
- [文档使用规范](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/ai/skills) / [Prompt 模板](https://easyfix-vn.github.io/easyfix-console-ui-doc/#/ai/prompts)。

在包含 `ai/` 目录的安装版本中，可将整个 Skill 复制到项目约定的 Agent 目录，保留相对引用：

```bash
mkdir -p .agents/skills
cp -R node_modules/@easyfix/console-ui/ai/skills/easyfix-console-ui .agents/skills/
```

在支持 Skill 的 Agent 中使用 `$easyfix-console-ui`。其他 Agent 可直接读取 `SKILL.md` 或复制相应 Prompt。规范不能替代用户需求，也不授权额外发布操作。

## 发布

GitHub Actions 通过 npm Trusted Publishing（OIDC）发布，不需要 `NPM_TOKEN`。在 npm 包设置的 Trusted Publisher 中配置：

- Provider：GitHub Actions。
- Organization or user：`easyfix-vn`。
- Repository：`easyfix-console-ui`。
- Workflow filename：`publish.yml`，Environment 留空。
- 允许直接 `npm publish`。

更新包版本后推送对应的 `v*` 标签即可发布。工作流会校验标签与 `package.json` 版本一致，执行测试和构建后发布。

若标签已推送但发布失败，先将工作流修复提交到 `main`，再到 Actions → Publish to npm → Run workflow，选择 `main` 并填写待发布版本（如 `0.3.14`）。该入口仅允许从 `main` 发布，且校验输入版本；无需移动已存在的标签。
