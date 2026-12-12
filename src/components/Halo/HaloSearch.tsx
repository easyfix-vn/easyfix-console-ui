"use client";

import { LoaderCircle, Search } from "lucide-react";
import { forwardRef, useImperativeHandle, useRef } from "react";
import { HaloEffect, type HaloSurfaceOptions } from "./HaloSurface";
import { EasyInput, type EasyInputProps } from "../EasyInput";
import { useEasyT } from "../../i18n";
import { cn } from "../../lib/utils";

export type HaloSearchProps = Omit<EasyInputProps, "type" | "prefix" | "onSearch"> & HaloSurfaceOptions & {
  onSearch?: (value: string) => void;
  loading?: boolean;
  searchLabel?: string;
};

export const HaloSearch = forwardRef<HTMLInputElement, HaloSearchProps>(function HaloSearch({
  frosted = true, motion, loading = false, allowClear = true, disabled, onSearch, onKeyDown,
  searchLabel, clearLabel, controlClassName, controlDecoration, ...props
}, ref) {
  const input = useRef<HTMLInputElement>(null);
  const t = useEasyT("zh-CN");
  useImperativeHandle(ref, () => input.current!);

  const submit = () => {
    if (!disabled && !loading && input.current?.reportValidity()) onSearch?.(input.current.value);
  };
  const icon = loading
    ? <LoaderCircle aria-hidden="true" className="ef-halo-search-spinner" />
    : <Search aria-hidden="true" />;

  return <EasyInput
    {...props} type="search" enterKeyHint={props.enterKeyHint ?? "search"} ref={input}
    aria-busy={loading || undefined} disabled={disabled} allowClear={allowClear}
    clearLabel={clearLabel ?? t("actions.clear")}
    controlDecoration={<><HaloEffect motion={disabled ? "none" : motion} />{controlDecoration}</>}
    controlClassName={cn("ef-halo ef-halo-field ef-halo-search", frosted && "ef-halo-frosted", controlClassName)}
    prefix={onSearch ? (
      <button type="button" className="ef-halo-search-trigger" aria-label={searchLabel ?? t("actions.search")}
        disabled={disabled || loading} onClick={submit}><span className="ef-halo-orb" aria-hidden="true" />{icon}</button>
    ) : <span aria-hidden="true" className="ef-halo-search-symbol"><span className="ef-halo-orb" />{icon}</span>}
    onKeyDown={(event) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || event.key !== "Enter" || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
      if (onSearch || loading) {
        event.preventDefault();
        if (!event.repeat) submit();
      }
    }}
  />;
});
