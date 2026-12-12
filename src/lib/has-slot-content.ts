import { Fragment, isValidElement, type ReactNode } from "react";

/** React 会忽略条件渲染的布尔值、空数组和空片段，布局插槽也应一并收起。 */
export function hasSlotContent(node: ReactNode): boolean {
  if (node == null || typeof node === "boolean" || node === "") return false;
  if (Array.isArray(node)) return node.some(hasSlotContent);
  if (isValidElement<{ children?: ReactNode }>(node) && node.type === Fragment) {
    return hasSlotContent(node.props.children);
  }
  return true;
}
