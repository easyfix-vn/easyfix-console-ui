"use client";

import * as React from "react";
import { ContextMenu as Primitive } from "@base-ui/react/context-menu";
import { cn } from "@/lib/utils";
import { MenuPopup, menuItemClassName } from "./menu";

const DisabledContext = React.createContext(false);

export function ContextMenu({ disabled = false, ...props }: Primitive.Root.Props): React.ReactElement {
  return (
    <DisabledContext.Provider value={disabled}>
      <Primitive.Root disabled={disabled} {...props} />
    </DisabledContext.Provider>
  );
}

export const ContextMenuTrigger = React.forwardRef<HTMLDivElement, Primitive.Trigger.Props>(
  function ContextMenuTrigger({ onKeyDown, render, tabIndex, ...props }, ref) {
    const disabled = React.useContext(DisabledContext);
    return (
      <Primitive.Trigger
        ref={ref}
        render={render}
        tabIndex={tabIndex ?? (!disabled && !render ? 0 : undefined)}
        aria-keyshortcuts={disabled ? undefined : "Shift+F10 ContextMenu"}
        data-slot="context-menu-trigger"
        {...props}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (disabled || event.defaultPrevented || event.repeat) return;
          if (event.key !== "ContextMenu" && !(event.shiftKey && event.key === "F10")) return;

          // Use the focused descendant so a row or tab retains its own action target.
          const target = event.target instanceof HTMLElement ? event.target : event.currentTarget;
          const bounds = target.getBoundingClientRect();
          const rtl = getComputedStyle(target).direction === "rtl";
          event.preventDefault();
          event.stopPropagation();
          target.dispatchEvent(new MouseEvent("contextmenu", {
            bubbles: true,
            cancelable: true,
            composed: true,
            button: 2,
            clientX: rtl ? bounds.right : bounds.left,
            clientY: bounds.bottom,
          }));
        }}
      />
    );
  },
);

/** Popup owns its portal and collision-aware positioner, like MenuPopup. */
export function ContextMenuPopup({
  align = "start", sideOffset = 2, className, ...props
}: React.ComponentProps<typeof MenuPopup>): React.ReactElement {
  return <MenuPopup align={align} sideOffset={sideOffset} data-slot="context-menu-popup"
    className={state => cn("min-w-32", typeof className === "function" ? className(state) : className)} {...props} />;
}

export function ContextMenuLinkItem({
  className, closeOnClick = true, variant = "default", inset, ...props
}: Primitive.LinkItem.Props & { inset?: boolean; variant?: "default" | "destructive" }): React.ReactElement {
  return (
    <Primitive.LinkItem
      className={state => cn(menuItemClassName, typeof className === "function" ? className(state) : className)}
      closeOnClick={closeOnClick}
      data-inset={inset}
      data-slot="context-menu-link-item"
      data-variant={variant}
      {...props}
    />
  );
}

export { Primitive as ContextMenuPrimitive, ContextMenuPopup as ContextMenuContent };
export {
  MenuGroup as ContextMenuGroup,
  MenuGroupLabel as ContextMenuLabel,
  MenuItem as ContextMenuItem,
  MenuCheckboxItem as ContextMenuCheckboxItem,
  MenuRadioGroup as ContextMenuRadioGroup,
  MenuRadioItem as ContextMenuRadioItem,
  MenuSeparator as ContextMenuSeparator,
  MenuShortcut as ContextMenuShortcut,
  MenuSub as ContextMenuSub,
  MenuSubTrigger as ContextMenuSubTrigger,
  MenuSubPopup as ContextMenuSubPopup,
  MenuSubPopup as ContextMenuSubContent,
} from "./menu";
