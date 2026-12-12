import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ContextMenu, ContextMenuTrigger, ContextMenuPopup, ContextMenuItem,
  ContextMenuSub, ContextMenuSubTrigger, ContextMenuSubPopup,
  ContextMenuCheckboxItem, ContextMenuRadioGroup, ContextMenuRadioItem,
  ContextMenuLinkItem,
} from "../context-menu";

function Example({ disabled, onAction = () => undefined }: { disabled?: boolean; onAction?: () => void }) {
  return <ContextMenu disabled={disabled}>
    <ContextMenuTrigger render={<button>Record</button>} />
    <ContextMenuPopup aria-label="Record actions">
      <ContextMenuItem disabled>Archived</ContextMenuItem>
      <ContextMenuItem onClick={onAction}>Rename</ContextMenuItem>
      <ContextMenuCheckboxItem>Show dates</ContextMenuCheckboxItem>
      <ContextMenuRadioGroup defaultValue="a">
        <ContextMenuRadioItem value="a">First</ContextMenuRadioItem>
        <ContextMenuRadioItem value="b">Second</ContextMenuRadioItem>
      </ContextMenuRadioGroup>
      <ContextMenuSub>
        <ContextMenuSubTrigger>Move</ContextMenuSubTrigger>
        <ContextMenuSubPopup aria-label="Destinations"><ContextMenuItem>Inbox</ContextMenuItem></ContextMenuSubPopup>
      </ContextMenuSub>
      <ContextMenuLinkItem href="#record">Open record</ContextMenuLinkItem>
    </ContextMenuPopup>
  </ContextMenu>;
}

describe("ContextMenu", () => {
  beforeEach(() => {
    vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

  it("opens a portal on right click, retains native primary click and activates an action once", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    const { container } = render(<Example onAction={onAction} />);
    const trigger = screen.getByRole("button", { name: "Record" });
    await user.click(trigger);
    expect(screen.queryByRole("menu")).toBeNull();
    await user.pointer({ keys: "[MouseRight]", target: trigger });
    const popup = await screen.findByRole("menu", { name: "Record actions" });
    expect(container).not.toContainElement(popup);
    expect(screen.getByRole("menuitem", { name: "Archived" })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("menuitem", { name: "Open record" })).toHaveAttribute("href", "#record");
    await user.click(screen.getByRole("menuitem", { name: "Rename" }));
    expect(onAction).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });

  it.each(["{Shift>}{F10}{/Shift}", "{ContextMenu}"])("opens from the focused descendant with %s and restores focus on Escape", async (keys) => {
    const user = userEvent.setup();
    const targets: EventTarget[] = [];
    render(<ContextMenu>
      <ContextMenuTrigger tabIndex={-1} onContextMenuCapture={event => targets.push(event.target)}>
        <button>First row</button><button>Second row</button>
      </ContextMenuTrigger>
      <ContextMenuPopup><ContextMenuItem>Inspect</ContextMenuItem></ContextMenuPopup>
    </ContextMenu>);
    const row = screen.getByRole("button", { name: "Second row" });
    row.focus();
    await user.keyboard(keys);
    expect(await screen.findByRole("menu")).toBeVisible();
    expect(targets).toEqual([row]);
    await user.keyboard("{Escape}");
    await waitFor(() => expect(row).toHaveFocus());
  });

  it("keeps check and radio selections open and supports nested menu navigation", async () => {
    const user = userEvent.setup();
    render(<Example />);
    fireEvent.contextMenu(screen.getByRole("button"), { clientX: 48, clientY: 40 });
    const check = await screen.findByRole("menuitemcheckbox");
    await user.click(check);
    expect(check).toHaveAttribute("aria-checked", "true");
    const radio = screen.getByRole("menuitemradio", { name: "Second" });
    await user.click(radio);
    expect(radio).toHaveAttribute("aria-checked", "true");
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Move" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(await screen.findByRole("menuitem", { name: "Inbox" })).toBeVisible();
    await user.keyboard("{ArrowLeft}");
    await waitFor(() => expect(screen.queryByRole("menuitem", { name: "Inbox" })).toBeNull());
    expect(screen.getByRole("menu", { name: "Record actions" })).toBeVisible();
  });

  it("allows controlled opening and leaves the browser menu alone when disabled", async () => {
    const { rerender } = render(<Example disabled />);
    const trigger = screen.getByRole("button", { name: "Record" });
    expect(fireEvent.contextMenu(trigger)).toBe(true);
    expect(fireEvent.keyDown(trigger, { key: "F10", shiftKey: true })).toBe(true);
    expect(screen.queryByRole("menu")).toBeNull();
    function Controlled() {
      const [open, setOpen] = useState(false);
      return <ContextMenu open={open} onOpenChange={setOpen}>
        <ContextMenuTrigger>Area</ContextMenuTrigger>
        <ContextMenuPopup><ContextMenuItem>Act</ContextMenuItem></ContextMenuPopup>
      </ContextMenu>;
    }
    rerender(<Controlled />);
    const area = screen.getByText("Area");
    expect(area).toHaveAttribute("tabindex", "0");
    fireEvent.contextMenu(area);
    expect(await screen.findByRole("menu")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("menuitem", { name: "Act" }));
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });

  it("opens on a stationary long press and cancels after movement, release or touch cancellation", () => {
    vi.useFakeTimers();
    render(<Example />);
    const trigger = screen.getByRole("button");
    const start = () => fireEvent.touchStart(trigger, { touches: [{ clientX: 35, clientY: 40 }] });
    for (const cancel of [
      () => fireEvent.touchMove(trigger, { touches: [{ clientX: 70, clientY: 75 }] }),
      () => fireEvent.touchEnd(trigger),
      () => fireEvent.touchCancel(trigger),
    ]) {
      start();
      cancel();
      act(() => vi.advanceTimersByTime(600));
      expect(screen.queryByRole("menu")).toBeNull();
    }
    start();
    act(() => vi.advanceTimersByTime(600));
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });
});
