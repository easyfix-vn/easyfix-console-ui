"use client";

import * as React from "react";
import type { EasyLocale } from "../../i18n";
import { getSystemTimeZone, type IanaTimeZone } from "../../lib/date-time-zone";

export type ConfigContextValue = {
  locale: EasyLocale;
  theme: "light" | "dark" | "system";
  prefix: string;
  timeZone: IanaTimeZone;
  /** 当前主题解析为实际生效的 light/dark（system 会跟随系统） */
  resolvedTheme: "light" | "dark";
};

export const ConfigContext = React.createContext<ConfigContextValue>({
  locale: "zh-CN",
  theme: "system",
  prefix: "easy",
  timeZone: getSystemTimeZone(),
  resolvedTheme: "light",
});

export function useConfig(): ConfigContextValue {
  return React.useContext(ConfigContext);
}
