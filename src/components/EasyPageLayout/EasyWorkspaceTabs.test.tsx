import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { EasyI18nProvider } from "../../i18n";
import { EasyWorkspaceTabs, type EasyWorkspaceTabItem, type EasyWorkspaceTabsProps } from "./EasyWorkspaceTabs";
import { nextWorkspaceTab, workspaceCloseKeys } from "./workspace-tab-actions";

const tabs: EasyWorkspaceTabItem[] = [
  { key: "home", label: "Home", pinned: true, closable: true },
  { key: "a", label: "Orders", closable: true },
  { key: "locked", label: "Restricted", closable: true, disabled: true },
  { key: "b", label: "Devices", closable: true },
  { key: "c", label: "Members", closable: true },
];

function show(props: Partial<EasyWorkspaceTabsProps>) {
  return render(<EasyI18nProvider locale="en-US">
    <EasyWorkspaceTabs items={tabs} activeKey="a" onSelect={vi.fn()} {...props} />
  </EasyI18nProvider>);
}

describe("workspace tab menu", () => {
  it("uses the invocation target and excludes pinned and disabled tabs", () => {
    expect(workspaceCloseKeys(tabs, "b", "others")).toEqual(["a", "c"]);
    expect(workspaceCloseKeys(tabs, "b", "left")).toEqual(["a"]);
    expect(workspaceCloseKeys(tabs, "b", "right")).toEqual(["c"]);
    expect(workspaceCloseKeys(tabs, "home", "all")).toEqual(["a", "b", "c"]);
    expect(workspaceCloseKeys(tabs, "home", "current")).toEqual([]);
    expect(workspaceCloseKeys(tabs, "locked", "all")).toEqual([]);
    expect(workspaceCloseKeys(tabs, "unknown", "all")).toEqual([]);
  });

  it("preserves the active route or selects its nearest remaining enabled neighbor", () => {
    expect(nextWorkspaceTab(tabs, "a", ["b", "c"])).toBe("a");
    expect(nextWorkspaceTab(tabs, "b", ["b"])).toBe("a");
    expect(nextWorkspaceTab(tabs, "b", ["b"], "c")).toBe("c");
    expect(nextWorkspaceTab(tabs, "b", ["b", "c"], "c")).toBe("a");
    expect(nextWorkspaceTab(tabs, "b", ["a"], "c")).toBe("b");
    expect(nextWorkspaceTab(tabs, "a", ["a", "b"])).toBe("home");
    expect(nextWorkspaceTab(tabs.slice(1), "a", ["a"])).toBe("b");
    expect(nextWorkspaceTab(tabs.slice(1), "a", ["a", "b", "c"])).toBeNull();
  });

  it("submits a batch once without selecting the right-clicked tab", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn(), onClose = vi.fn(), onCloseTabs = vi.fn();
    show({ onSelect, onClose, onCloseTabs });
    fireEvent.contextMenu(screen.getByRole("tab", { name: "Devices" }));
    await user.click(await screen.findByRole("menuitem", { name: "Close other tabs" }));
    expect(onCloseTabs).toHaveBeenCalledExactlyOnceWith(["a", "c"], "b");
    expect(onSelect).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("targets keyboard refresh and returns focus after dismissal", async () => {
    const user = userEvent.setup(), onRefresh = vi.fn(), onSelect = vi.fn();
    show({ onRefresh, onSelect });
    const target = screen.getByRole("tab", { name: "Devices" });
    target.focus();
    await user.keyboard("{Shift>}{F10}{/Shift}");
    await user.click(await screen.findByRole("menuitem", { name: "Refresh" }));
    expect(onRefresh).toHaveBeenCalledExactlyOnceWith("b");
    await waitFor(() => expect(target).toHaveFocus());
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("keeps legacy single close and disables unsupported multi-target operations", async () => {
    const user = userEvent.setup(), onClose = vi.fn();
    show({ onClose });
    fireEvent.contextMenu(screen.getByRole("tab", { name: "Devices" }));
    expect(await screen.findByRole("menuitem", { name: "Close all tabs" })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("menuitem", { name: "Refresh" })).toHaveAttribute("aria-disabled", "true");
    await user.click(screen.getByRole("menuitem", { name: "Close tab" }));
    expect(onClose).toHaveBeenCalledExactlyOnceWith("b");
  });

  it("can disable the context menu while retaining the single-tab close button", async () => {
    const user = userEvent.setup(), onClose = vi.fn(), onCloseTabs = vi.fn();
    show({ onClose, onCloseTabs, contextMenu: false });
    fireEvent.contextMenu(screen.getByRole("tab", { name: "Orders" }));
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Close Orders" }));
    expect(onClose).toHaveBeenCalledExactlyOnceWith("a");
    expect(onCloseTabs).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "Close Home" })).not.toBeInTheDocument();
  });
});
