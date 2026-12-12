"use client";

import * as React from "react";
import {
  defaultMessages,
  getByPath,
  I18nContext,
  interpolate,
  mergeMessages,
  type EasyLocale,
  type LocaleMessages,
  type TFunction,
} from "./context";

export type EasyI18nProviderProps = {
  locale: EasyLocale;
  messages?: LocaleMessages;
  children: React.ReactNode;
};

/** 内部 Provider，由 ConfigProvider 自动包裹 */
export function EasyI18nProvider({
  locale,
  messages,
  children,
}: EasyI18nProviderProps): React.ReactElement {
  const merged = React.useMemo(
    () => mergeMessages(defaultMessages[locale] ?? defaultMessages["zh-CN"], messages),
    [locale, messages],
  );

  const t = React.useCallback<TFunction>(
    (key, params) => {
      const text = getByPath(merged, key);
      // 找不到时返回原 key，便于业务传入 headerKey="姓名" 这类已是中文文案的场景
      return text == null ? key : interpolate(text, params);
    },
    [merged],
  );

  const value = React.useMemo(
    () => ({ locale, messages: merged, t }),
    [locale, merged, t],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
