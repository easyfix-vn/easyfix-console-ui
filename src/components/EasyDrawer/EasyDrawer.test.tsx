import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  EasyDrawer,
  EasyDrawerPopup,
  EasyDrawerRoot,
} from "./EasyDrawer";

describe("EasyDrawer", () => {
  it("点击触发器后抽屉打开", async () => {
    const user = userEvent.setup();
    render(
      <EasyDrawer trigger={<button>打开抽屉</button>} title="测试标题">
        <p>抽屉内容</p>
      </EasyDrawer>,
    );
    await user.click(screen.getByRole("button", { name: "打开抽屉" }));
    expect(await screen.findByText("测试标题")).toBeInTheDocument();
  });

  it("抽屉标题渲染正确", async () => {
    const user = userEvent.setup();
    render(
      <EasyDrawer trigger={<button>打开</button>} title="自定义标题">
        <p>内容</p>
      </EasyDrawer>,
    );
    await user.click(screen.getByRole("button", { name: "打开" }));
    expect(await screen.findByText("自定义标题")).toBeInTheDocument();
  });

  it("关闭按钮可关闭抽屉", async () => {
    const user = userEvent.setup();
    render(
      <EasyDrawer trigger={<button>打开</button>} title="标题">
        <p>内容</p>
      </EasyDrawer>,
    );
    await user.click(screen.getByRole("button", { name: "打开" }));
    expect(await screen.findByText("标题")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Close drawer" }));
    await waitFor(() => {
      expect(screen.queryByText("标题")).not.toBeInTheDocument();
    });
  });

  it("抽屉内容正确渲染", async () => {
    const user = userEvent.setup();
    render(
      <EasyDrawer trigger={<button>打开</button>} title="标题">
        <p>这是抽屉的正文内容</p>
      </EasyDrawer>,
    );
    await user.click(screen.getByRole("button", { name: "打开" }));
    expect(await screen.findByText("这是抽屉的正文内容")).toBeInTheDocument();
  });

  it("描述信息正确渲染", async () => {
    const user = userEvent.setup();
    render(
      <EasyDrawer
        trigger={<button>打开</button>}
        title="标题"
        description="这是描述"
      >
        <p>内容</p>
      </EasyDrawer>,
    );
    await user.click(screen.getByRole("button", { name: "打开" }));
    expect(await screen.findByText("这是描述")).toHaveClass("sr-only");
    expect(screen.getByRole("dialog", { name: "标题" })).toHaveAccessibleDescription("这是描述");
    expect(screen.getByText("标题").closest('[data-slot="easy-drawer-header"]')).toHaveTextContent(/^标题$/);
  });

  it("footer 正确渲染", async () => {
    const user = userEvent.setup();
    render(
      <EasyDrawer
        trigger={<button>打开</button>}
        title="标题"
        footer={<button>确认</button>}
      >
        <p>内容</p>
      </EasyDrawer>,
    );
    await user.click(screen.getByRole("button", { name: "打开" }));
    expect(
      await screen.findByRole("button", { name: "确认" }),
    ).toBeInTheDocument();
  });

  it("受控关闭保留弹层，等浏览器完成退场后只通知一次", async () => {
    const onComplete = vi.fn();
    const view = (open: boolean) => (
      <EasyDrawer title="编辑" open={open} onOpenChangeComplete={onComplete}>
        正文
      </EasyDrawer>
    );
    const { rerender } = render(view(true));
    const popup = screen.getByRole("dialog");
    expect(popup).toHaveClass("ef-drawer-popup");
    expect(document.querySelector('[data-slot="easy-drawer-backdrop"]')).toHaveClass("ef-drawer-backdrop");
    let finish!: () => void;
    const finished = new Promise<void>(resolve => { finish = resolve; });
    const getAnimations = vi.fn(() => [{ finished }]);
    Object.defineProperty(popup, "getAnimations", { value: getAnimations });
    rerender(view(false));
    await waitFor(() => expect(getAnimations).toHaveBeenCalled());
    expect(popup).toHaveAttribute("data-ending-style");
    expect(onComplete).not.toHaveBeenCalledWith(false);
    await act(async () => { finish(); });
    await waitFor(() => expect(popup).not.toBeInTheDocument());
    expect(onComplete.mock.calls.filter(([open]) => !open)).toHaveLength(1);
  });

  it.each(["right", "left"] as const)(
    "%s 方向保留视口外边距和圆角",
    (position) => {
      render(
        <EasyDrawerRoot open>
          <EasyDrawerPopup position={position} showCloseButton={false}>
            <p>布局内容</p>
          </EasyDrawerPopup>
        </EasyDrawerRoot>,
      );

      expect(
        document.querySelector('[data-slot="easy-drawer-viewport"]'),
      ).toHaveClass("p-3", "sm:p-4");
      expect(
        document.querySelector('[data-slot="easy-drawer-popup"]'),
      ).toHaveClass("h-full", "w-full", "rounded-2xl");
    },
  );

  it.each(["right", "left", "top", "bottom"] as const)(
    "首次 defaultOpen 也为 %s 设置进场方向",
    position => {
      render(
        <EasyDrawer title="编辑" defaultOpen position={position}>
          正文
        </EasyDrawer>,
      );
      const popup = screen.getByRole("dialog");
      expect(popup).toHaveAttribute("data-open");
      expect(popup).toHaveAttribute("data-ef-drawer-position", position);
    },
  );
});
