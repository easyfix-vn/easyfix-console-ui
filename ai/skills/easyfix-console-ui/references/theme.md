# 主题与宿主 / Theme and host ownership

样式只引入一次，主题和语言由宿主统一管理。页面沿用语义色、间距和按钮层级，嵌入页复用宿主配置。

## Shared styling

- Import `@easyfix/console-ui/styles.css` once at the app style entry. A project compiling library sources through Tailwind should avoid loading a second compiled copy.
- Pair `bg-background` with `text-foreground`, `bg-card` with `text-card-foreground` and `bg-primary` with `text-primary-foreground`. Use `text-muted-foreground`, `border-border` and `ring-ring` for secondary text, boundaries and focus.
- Keep the existing compact spacing and radii. Use one frame for filters, results and pagination. Emphasize one action per task area. Use the table toolbar for Create or bulk actions and the form footer for Save. Use `outline` or `ghost` for secondary actions.
- Label controls and icon-only actions. Pair status colors with text or icons and verify keyboard focus and contrast in both themes.

实心主按钮沿用宿主 `--primary`，默认为品牌橙 #ff8624，文字和图标使用白色 text-primary-foreground。默认白字对比度约 2.42:1，低于普通文字 AA 的 4.5:1。链接和选中文字用 text-primary，输入框中性边框用 input，键盘焦点用 ring，错误状态用 destructive。悬停和按下依次使用 `--primary-hover`、`--primary-active`，保持白色前景，避免叠黑色遮罩。深色主题使用 background、card、popover 区分画布、内容和浮层。保留 Logo 的原始资源。

## 选中态

工作台侧栏、TagView 与业务标签分别使用 EasyNavigationMenu、EasyWorkspaceTabs 和 EasyTabContainer。选中文字使用 `text-primary`，实心指示标记沿用宿主 `--primary`。示例与业务页面均复用这些组件的激活态、指示线、悬停过渡及键盘反馈。

Steps 的当前与已完成标记、Switch、RadioGroup、RadioCards、CheckboxGroup、CheckboxCards 和 Calendar 共用宿主 `--primary`，默认为 `#FF8624`。已选标记在悬停时保持主题色，轮廓仅在键盘聚焦时显示。卡片通过原有边框换色表示选中，标题沿用正文色。日历范围首尾为实心，中间日期使用主题色浅底配正文色。

开关滑块、单选圆点、复选勾与半选横线、实心日期数字在亮暗主题均为白色。白色与默认品牌橙的对比度为 2.42:1，低于控件标记常用的 3:1 及普通文字的 4.5:1。保留开关位置、勾形、步骤序号等状态线索。

## Providers

`ConfigProvider` writes `.dark` and `lang` on the document root. One owner controls theme, locale and time zone. Embedded pages inherit the host contract. `prefix` does not isolate CSS. Built-in themes are `light`, `dark` and `system`. Easyfix runtime apps keep `zh-CN`, `en-US` and `vi` in sync.

For a standalone app without an existing provider, use an entry boundary like this.

```tsx
import type { ReactNode } from "react";
import { ConfigProvider, type EasyLocale, type LocaleMessages } from "@easyfix/console-ui";
import "@easyfix/console-ui/styles.css";

export function StandaloneProviders({ children, locale, messages }: {
  children: ReactNode;
  locale: EasyLocale;
  messages: LocaleMessages;
}) {
  return <ConfigProvider theme="system" locale={locale} messages={messages}>
    {children}
  </ConfigProvider>;
}
```

For local translations, pass `locale` and the selected language’s message dictionary to `EasyI18nProvider`. Use dictionary paths for `labelKey` and `headerKey` or translated strings supplied by the host.

## 水印 / Watermark

水印由应用入口的 ConfigProvider.watermark 管理。content 接受文字或静态 JSX，gap 为水平、垂直间距，rotate 为角度，opacity 为 0 到 1，enabled 控制启停，局部面板使用 Watermark 和定位宿主。全局未配置时关闭；显式传入定位元素 container 可限定覆盖范围，null 等待元素挂载。大面积优先用文字，标记内只放装饰内容。打印样式自动隐藏水印。

`<ConfigProvider watermark={{ content: "Easyfix", gap: [128, 88], rotate: -22, opacity: 0.09 }}>{children}</ConfigProvider>`

## Workspace surfaces

`EasyPageLayout` draws static `dots` behind the main content. Choose `workspaceTexture="none"` for a plain workspace, or set `workspaceTextureOpacity` from 0 to 1. For a custom canvas use a relative isolated host, render `TextureOverlay` first, and put foreground content in solid cards. Keep filter, toolbar, rows and pagination on the built-in table surface.

## Form actions

Align Cancel and Submit to the trailing edge on a transparent row. Use the standard secondary and primary button variants. Place a short hint by the control it explains.
