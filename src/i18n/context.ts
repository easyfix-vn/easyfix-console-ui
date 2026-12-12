"use client";

import * as React from "react";
import { enUS } from "./locales/en-US";
import { vi } from "./locales/vi";
import { zhCN } from "./locales/zh-CN";

export type EasyLocale = "zh-CN" | "en-US" | "vi";

/** 嵌套字典类型，叶子节点为字符串 */
export type LocaleMessages = {
  [key: string]: string | LocaleMessages;
};

/** 内置默认翻译资源（可被 ConfigProvider 的 messages 合并/覆盖） */
export const defaultMessages: Record<EasyLocale, LocaleMessages> = {
  "zh-CN": zhCN as unknown as LocaleMessages,
  "en-US": enUS as unknown as LocaleMessages,
  vi: vi as unknown as LocaleMessages,
};

/** 支持点路径取值，如 actions.search */
export function getByPath(messages: LocaleMessages, key: string): string | undefined {
  const segments = key.split(".");
  let current: string | LocaleMessages | undefined = messages;
  for (const seg of segments) {
    if (current && typeof current === "object" && seg in current) {
      current = (current as LocaleMessages)[seg];
    } else {
      return undefined;
    }
  }
  return typeof current === "string" ? current : undefined;
}

/** 简易模板替换：{{name}} */
export function interpolate(text: string, params?: Record<string, unknown>): string {
  if (!params) return text;
  return text.replace(/\{\{\s*(\w+)\s*\}\}/g, (_match, name: string) => {
    const v = params[name];
    return v == null ? "" : String(v);
  });
}

/** 深合并两个 messages 对象 */
export function mergeMessages(
  base: LocaleMessages,
  ext?: LocaleMessages,
): LocaleMessages {
  if (!ext) return base;
  const result: LocaleMessages = { ...base };
  for (const k of Object.keys(ext)) {
    const a = result[k];
    const b = ext[k];
    if (
      a &&
      b &&
      typeof a === "object" &&
      typeof b === "object" &&
      !Array.isArray(a) &&
      !Array.isArray(b)
    ) {
      result[k] = mergeMessages(a, b);
    } else if (b !== undefined) {
      result[k] = b;
    }
  }
  return result;
}

export type TFunction = (
  key: string,
  params?: Record<string, unknown>,
) => string;

type I18nContextValue = {
  locale: EasyLocale;
  messages: LocaleMessages;
  t: TFunction;
};

export const I18nContext = React.createContext<I18nContextValue | null>(null);

const fallbackContext: I18nContextValue = {
  locale: "zh-CN",
  messages: defaultMessages["zh-CN"],
  t: interpolate,
};

/** 未挂载 ConfigProvider 时可指定后备语言，默认保留原始 key。 */
export function useEasyT(fallbackLocale?: EasyLocale): TFunction {
  const ctx = React.useContext(I18nContext);
  const fallback = React.useCallback<TFunction>(
    (key, params) => interpolate(
      fallbackLocale ? getByPath(defaultMessages[fallbackLocale], key) ?? key : key,
      params,
    ),
    [fallbackLocale],
  );
  return ctx?.t ?? fallback;
}

/** 同上，返回完整 i18n 上下文（含 locale） */
export function useEasyI18n(): I18nContextValue {
  return React.useContext(I18nContext) ?? fallbackContext;
}
