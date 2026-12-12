import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ConfigProvider } from "../ui/config-provider";
import { Watermark, type WatermarkConfig } from "./index";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function markSize(width: number, height: number) {
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(width);
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(height);
}

describe("Watermark", () => {
  it("paints text with one SVG pattern and keeps the mark and gap in local CSS pixels", () => {
    markSize(60, 20);
    const { container, rerender } = render(<Watermark content="内部" gap={[20, 10]} rotate={0} />);
    const pattern = container.querySelector("pattern");
    expect(pattern).toHaveAttribute("width", "80");
    expect(pattern).toHaveAttribute("height", "30");
    expect(container.querySelector("rect")).toHaveAttribute("fill", `url(#${pattern?.id})`);
    rerender(<Watermark content="内部" gap={[20, 10]} rotate={-45} opacity={2} />);
    expect(pattern).toHaveAttribute("width", "77");
    expect(pattern).toHaveAttribute("height", "67");
    expect(container.querySelectorAll("text")).toHaveLength(1);
    expect(container.querySelector("text")).toHaveTextContent("内部");
    expect(container.firstElementChild).toHaveStyle({ opacity: "1" });
  });

  it("limits custom DOM density, covers the surface and updates its grid after resize", () => {
    markSize(1, 1);
    const width = vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(3840);
    const height = vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(2160);
    let notify = () => {};
    const disconnect = vi.fn();
    vi.stubGlobal("ResizeObserver", class {
      constructor(callback: () => void) { notify = callback; }
      observe() {}
      disconnect = disconnect;
    });
    const { container, unmount } = render(<Watermark content={<i />} gap={[0, 0]} rotate={0} />);
    const grid = container.querySelector<HTMLElement>("[data-watermark-grid]")!;
    const [, columns, pitch] = /repeat\((\d+), (\d+)px\)/.exec(grid.style.gridTemplateColumns)!;
    expect(grid.children.length).toBeLessThanOrEqual(512);
    expect(Number(columns) * Number(pitch)).toBeGreaterThanOrEqual(3840);
    expect(grid.children.length / Number(columns) * parseInt(grid.style.gridAutoRows)).toBeGreaterThanOrEqual(2160);
    width.mockReturnValue(4);
    height.mockReturnValue(3);
    act(() => notify());
    expect(grid.children).toHaveLength(12);
    expect(grid.firstElementChild?.firstElementChild?.tagName).toBe("I");
    unmount();
    expect(disconnect).toHaveBeenCalledOnce();
  });

  it("toggles and moves a provider watermark without remounting application controls", () => {
    const app = (watermark?: WatermarkConfig) => (
      <ConfigProvider theme="light" watermark={watermark}><input aria-label="Draft" /><section /></ConfigProvider>
    );
    const { container, rerender, unmount } = render(app());
    const field = screen.getByRole("textbox");
    const host = container.querySelector("section")!;
    const layer = () => document.querySelector<HTMLElement>("[data-slot=watermark]");
    expect(layer()).toBeNull();
    fireEvent.change(field, { target: { value: "保留草稿" } });
    rerender(app({ content: "内部" }));
    expect(layer()?.parentElement).toBe(document.body);
    expect(layer()).toHaveAttribute("data-viewport");
    expect(layer()?.inert).toBe(true);
    rerender(app({ container: null }));
    expect(layer()).toBeNull();
    rerender(app({ container: host, content: <strong>区域标记</strong> }));
    expect(host.firstElementChild).toBe(layer());
    expect(layer()).not.toHaveAttribute("data-viewport");
    expect(layer()).toHaveAttribute("aria-hidden", "true");
    expect(layer()).toHaveTextContent("区域标记");
    rerender(app({ enabled: false }));
    expect(layer()).toBeNull();
    expect(screen.getByRole("textbox")).toBe(field);
    expect(field).toHaveValue("保留草稿");
    rerender(app({ content: "内部" }));
    unmount();
    expect(layer()).toBeNull();
  });
});
