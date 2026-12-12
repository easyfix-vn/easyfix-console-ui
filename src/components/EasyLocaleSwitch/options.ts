import cnFlag from "flag-icons/flags/4x3/cn.svg";
import gbFlag from "flag-icons/flags/4x3/gb.svg";
import vnFlag from "flag-icons/flags/4x3/vn.svg";
import type { EasyLocaleOption } from "./EasyLocaleSwitch";

export const defaultEasyLocales: EasyLocaleOption[] = [
  { locale: "vi", label: "VI", flag: "vn", flagSrc: vnFlag },
  { locale: "en-US", label: "EN", flag: "gb", flagSrc: gbFlag },
  { locale: "zh-CN", label: "中文", flag: "cn", flagSrc: cnFlag },
];
