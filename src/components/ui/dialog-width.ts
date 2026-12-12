import type { Dialog as DialogPrimitive } from "@base-ui/react/dialog";

export type DialogWidth = "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl" | "full" | (string & {});

const dialogWidthMap: Record<string, string> = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-xl",
  "2xl": "max-w-2xl",
  "3xl": "max-w-3xl",
  "4xl": "max-w-4xl",
  "5xl": "max-w-5xl",
  full: "max-w-full",
};

export function getDialogWidthProps(width: DialogWidth | undefined, style: DialogPrimitive.Popup.Props["style"]) {
  const className = width && dialogWidthMap[width];
  if (!width || className) return { className, style };
  const withWidth: DialogPrimitive.Popup.Props["style"] = state => ({
    maxWidth: width,
    ...(typeof style === "function" ? style(state) : style),
  });
  return { className: undefined, style: withWidth };
}
