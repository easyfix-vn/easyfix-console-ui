import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import userEvent from "@testing-library/user-event";
import { Drawer, DrawerContent, DrawerTitle, DrawerFooter, DrawerPanel } from "../drawer";

describe("Drawer layout", () => {
  it.each(["right", "left", "top", "bottom"] as const)(
    "shares the popup/backdrop motion styles for %s",
    position => {
      render(<Drawer defaultOpen position={position}><DrawerContent><DrawerTitle>Details</DrawerTitle></DrawerContent></Drawer>);
      expect(screen.getByRole("dialog")).toHaveClass("ef-drawer-popup");
      expect(screen.getByRole("dialog")).toHaveAttribute("data-ef-drawer-position", position);
      expect(document.querySelector('[data-slot="drawer-backdrop"]')).toHaveClass("ef-drawer-backdrop");
    },
  );

  it("keeps an explicit modal open on Escape and allows its close control", async () => {
    const user = userEvent.setup();
    render(<Drawer defaultOpen closeOnEscape={false} closeOnBackdropClick={false} closeOnSwipe={false}>
      <DrawerContent><DrawerTitle>Details</DrawerTitle></DrawerContent>
    </Drawer>);
    await user.keyboard("{Escape}");
    expect(screen.getByRole("dialog")).toHaveAttribute("data-open");
    await user.click(screen.getByRole("button", { name: "actions.close" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("keeps the footer fixed while the panel uses a fading scroll area", () => {
    render(
      <div data-slot="drawer-popup">
        <DrawerPanel allowSelection={false}>Scrollable content</DrawerPanel>
        <DrawerFooter allowSelection={false}>Footer actions</DrawerFooter>
      </div>,
    );

    const panel = screen.getByText("Scrollable content");
    const scrollViewport = panel.closest("[data-slot=scroll-area-viewport]");
    const scrollRoot = scrollViewport?.parentElement;
    const footer = screen.getByText("Footer actions");

    expect(scrollRoot).toHaveClass("flex-1", "min-h-0");
    expect(scrollViewport).toHaveClass("mask-b-from-[calc(100%-min(var(--fade-size),var(--scroll-area-overflow-y-end)))]");
    expect(panel).toHaveClass("pb-6");
    expect(footer).toHaveClass("sticky", "bottom-0", "shrink-0");
  });
});
