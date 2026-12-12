import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { EasyI18nProvider } from "@/i18n";
import { lazyPanel } from "../lazy-panel";

describe("lazy panel", () => {
  it("shares one import between instances and keeps current props while loading", async () => {
    type Content = React.FC<{ label: string }>;
    let resolve!: (content: Content) => void;
    const pending = new Promise<Content>((ready) => { resolve = ready; });
    const load = vi.fn(() => pending);
    const Panel = lazyPanel(load, "grid");
    expect(load).not.toHaveBeenCalled();

    const { rerender } = render(<Panel label="Old" />);
    expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument();
    rerender(<><Panel label="First" /><Panel label="Second" /></>);
    await act(async () => resolve(({ label }) => <div>{label}</div>));

    expect(load).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Old")).toBeNull();
    expect(screen.getByText("First")).toBeInTheDocument();
    expect(screen.getByText("Second")).toBeInTheDocument();
  });

  it("supports keyboard retry after import failure, without tearing down the parent", async () => {
    const user = userEvent.setup();
    const load = vi.fn(async () => () => <div>Ready</div>)
      .mockRejectedValueOnce(new Error("Offline"));
    const Panel = lazyPanel(load, "grid");
    // React reports caught lazy component errors to the console in development.
    const handleError = (event: ErrorEvent) => {
      if (event.error?.cause?.message === "Offline") event.preventDefault();
    };
    window.addEventListener("error", handleError);
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      render(
        <EasyI18nProvider locale="zh-CN">
          <input defaultValue="draft" />
          <Panel />
        </EasyI18nProvider>,
      );
      expect(await screen.findByRole("alert")).toHaveTextContent("面板加载失败");
      await user.type(screen.getByRole("textbox"), "1");
      await user.tab();
      expect(screen.getByRole("button", { name: "重试" })).toHaveFocus();
      await user.keyboard("{Enter}");
      expect(await screen.findByText("Ready")).toBeInTheDocument();
      expect(screen.getByRole("textbox")).toHaveValue("draft1");
      expect(load).toHaveBeenCalledTimes(2);
    } finally {
      window.removeEventListener("error", handleError);
      log.mockRestore();
    }
  });
});
