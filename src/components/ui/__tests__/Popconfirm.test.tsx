import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Popconfirm } from "../popconfirm";
import { Button } from "../button";
import { ConfigProvider } from "../config-provider";

describe("Popconfirm", () => {
  it.each(["Confirm", "Cancel"])("closes an uncontrolled popup after %s", async action => {
    const user = userEvent.setup();
    const confirm = vi.fn();
    const cancel = vi.fn();
    render(<ConfigProvider theme="light" locale="en-US">
      <Popconfirm title="Archive document?" description="You can restore it later."
        onConfirm={confirm} onCancel={cancel}><Button>Archive</Button></Popconfirm>
    </ConfigProvider>);
    const trigger = screen.getByRole("button", { name: "Archive" });
    await user.click(trigger);
    expect(await screen.findByRole("dialog", { name: "Archive document?" })).toHaveAccessibleDescription("You can restore it later.");
    await user.click(screen.getByRole("button", { name: action }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(confirm).toHaveBeenCalledTimes(action === "Confirm" ? 1 : 0);
    expect(cancel).toHaveBeenCalledTimes(action === "Cancel" ? 1 : 0);
  });

  it("allows keyboard dismissal without firing either action", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    render(<Popconfirm title="Pause job?" onConfirm={onAction} onCancel={onAction}><Button>Pause</Button></Popconfirm>);
    const trigger = screen.getByRole("button", { name: "Pause" });
    await user.tab();
    await user.keyboard("{Enter}");
    expect(await screen.findByRole("dialog", { name: "Pause job?" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(trigger).toHaveFocus());
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(onAction).not.toHaveBeenCalled();
  });
});
