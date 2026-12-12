import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EasyI18nProvider } from "@/i18n";
import { DataList, DataListItem, DataListLabel, DataListValue } from "../data-list";

const subscriptions = new Map<Element, () => void>();
const observe = vi.fn();

beforeEach(() => {
  observe.mockClear();
  vi.stubGlobal("ResizeObserver", class {
    private targets = new Set<Element>();
    constructor(private callback: () => void) {}
    observe(target: Element) {
      observe(target);
      this.targets.add(target);
      subscriptions.set(target, this.callback);
    }
    unobserve(target: Element) {
      this.targets.delete(target);
      subscriptions.delete(target);
    }
    disconnect() {
      for (const target of this.targets) this.unobserve(target);
    }
  });
});

afterEach(() => {
  subscriptions.clear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("DataList", () => {
  it("skips measurements and text extraction for static rows", () => {
    const readText = vi.fn(() => "Derived");
    const Value = () => <strong>Ready</strong>;
    const child = { ...<Value />, props: { get children() { return readText(); } } };
    const rows = (copyable: boolean) => (
      <DataList>
        <DataListItem>
          <DataListLabel tooltip={false}>Status</DataListLabel>
          <DataListValue copyable={copyable}>{child}</DataListValue>
        </DataListItem>
      </DataList>
    );
    const { rerender } = render(rows(false));
    expect(screen.getByText("Ready")).toBeInTheDocument();
    expect(observe).not.toHaveBeenCalled();
    expect(readText).not.toHaveBeenCalled();
    rerender(rows(true));
    expect(readText).toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "复制" })).toBeInTheDocument();
  });

  it("measures updated labels, tracks the tooltip trigger replacement and disconnects on disable", async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLElement>();
    let width = 90;
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(function () {
      return this.tagName === "DT" ? width : 0;
    });
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockImplementation(function () {
      return this.tagName === "DT" ? (this.textContent?.length ?? 0) * 10 : 0;
    });
    const label = (text: string, tooltip = true) => (
      <DataList><DataListLabel ref={ref} tooltip={tooltip} tooltipContent="Complete label">{text}</DataListLabel></DataList>
    );
    const { rerender, unmount } = render(label("Name"));
    const first = ref.current!;
    expect(subscriptions.has(first)).toBe(true);
    rerender(label("Longer label"));
    const overflow = ref.current!;
    expect(overflow).not.toBe(first);
    expect(subscriptions.has(first)).toBe(false);
    expect(subscriptions.has(overflow)).toBe(true);
    // 浮层打开后 Floating UI 也会观察锚点，保留 DataList 自己的回调。
    const resizeLabel = subscriptions.get(overflow)!;
    await user.tab();
    expect(overflow).toHaveFocus();
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Complete label");
    width = 140;
    act(() => resizeLabel());
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(subscriptions.has(overflow)).toBe(false);
    expect(subscriptions.has(ref.current!)).toBe(true);
    rerender(label("Longer label", false));
    expect(subscriptions.has(ref.current!)).toBe(false);
    rerender(label("Name"));
    const current = ref.current!;
    expect(subscriptions.has(current)).toBe(true);
    unmount();
    expect(subscriptions.has(current)).toBe(false);
    expect(ref.current).toBeNull();
  });

  it("responds to value text and line changes, translates toggles and watches only while clamped", async () => {
    const user = userEvent.setup();
    vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockImplementation(function () {
      return this.textContent === "Long value" ? 60 : 20;
    });
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockImplementation(function () {
      return 20 * Number(this.style.webkitLineClamp || 1);
    });
    const value = (text: string, lines: number, locale: "en-US" | "vi" = "en-US") => (
      <EasyI18nProvider locale={locale}>
        <DataList><DataListValue collapsible={lines ? { lines } : false}>{text}</DataListValue></DataList>
      </EasyI18nProvider>
    );
    const { rerender } = render(value("Short", 2));
    expect(screen.queryByRole("button")).toBeNull();
    rerender(value("Long value", 2));
    const content = screen.getByText("Long value");
    expect(subscriptions.has(content)).toBe(true);
    await user.click(screen.getByRole("button", { name: "Expand" }));
    expect(subscriptions.has(content)).toBe(false);
    expect(screen.getByRole("button", { name: "Collapse" })).toHaveAttribute("aria-expanded", "true");
    rerender(value("Long value", 2, "vi"));
    await user.click(screen.getByRole("button", { name: "Thu gọn" }));
    expect(screen.getByRole("button", { name: "Mở rộng" })).toHaveAttribute("aria-expanded", "false");
    expect(subscriptions.has(content)).toBe(true);
    rerender(value("Long value", 3));
    expect(screen.queryByRole("button")).toBeNull();
    rerender(value("Long value", 0));
    expect(subscriptions.has(content)).toBe(false);
  });
});
