"use client";

import * as React from "react";
import { ConfigContext, type ConfigContextValue } from "./config-context";
import { GlobalWatermark, type WatermarkConfig } from "../Watermark/Watermark";
import {
  EasyI18nProvider,
  type EasyLocale,
  type LocaleMessages,
} from "../../i18n";
import {
  normalizeDateTimeZone,
  type IanaTimeZone,
} from "../../lib/date-time-zone";

export type ConfigProviderProps = {
  /** 应用语言，控制内置组件文案（搜索、表格、分页等） */
  locale?: EasyLocale;
  /** 主题：light / dark / system（跟随系统） */
  theme?: "light" | "dark" | "system";
  /** CSS 类名前缀，预留给未来支持自定义命名空间 */
  prefix?: string;
  /** IANA 时区标识（如 Asia/Shanghai 或 UTC）；不接受 UTC+08 这类偏移标签 */
  timeZone?: IanaTimeZone;
  /** 自定义/扩展翻译文案，会与内置 messages 深合并（可覆盖默认值） */
  messages?: LocaleMessages;
  /** 应用级装饰水印，默认关闭。 */
  watermark?: WatermarkConfig;
  children: React.ReactNode;
};

export function ConfigProvider({
  locale = "zh-CN",
  theme = "system",
  prefix = "easy",
  timeZone,
  messages,
  watermark,
  children,
}: ConfigProviderProps): React.ReactElement {
  const resolvedTimeZone = React.useMemo(
    () => normalizeDateTimeZone(timeZone),
    [timeZone],
  );
  const preference = React.useMemo(() => theme === "system" && typeof window !== "undefined"
    ? window.matchMedia?.("(prefers-color-scheme: dark)") : undefined, [theme]);
  const subscribe = React.useCallback((notify: () => void) => {
    preference?.addEventListener("change", notify);
    return () => preference?.removeEventListener("change", notify);
  }, [preference]);
  const systemDark = React.useSyncExternalStore(subscribe, () => preference?.matches ?? false, () => false);
  const resolvedTheme = theme === "system" ? (systemDark ? "dark" : "light") : theme;

  React.useEffect(() => {
    document.documentElement.classList.toggle("dark", resolvedTheme === "dark");
  }, [resolvedTheme]);

  // 把 locale 同步到 <html lang>，便于无障碍/搜索引擎识别
  React.useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale;
    }
  }, [locale]);

  const value = React.useMemo<ConfigContextValue>(
    () => ({ locale, theme, prefix, timeZone: resolvedTimeZone, resolvedTheme }),
    [locale, theme, prefix, resolvedTimeZone, resolvedTheme],
  );

  return (
    <ConfigContext.Provider value={value}>
      <EasyI18nProvider locale={locale} messages={messages}>
        {children}
        {watermark && watermark.enabled !== false && <GlobalWatermark {...watermark} />}
      </EasyI18nProvider>
    </ConfigContext.Provider>
  );
}
