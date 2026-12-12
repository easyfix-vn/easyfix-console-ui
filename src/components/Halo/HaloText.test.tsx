import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { HaloButton, HaloText } from "./index";

describe("HaloText", () => {
  it("keeps one accessible button label and full Unicode graphemes", () => {
    const label = "导出 👩🏽‍💻 e\u0301 🇻🇳";
    const ref = createRef<HTMLSpanElement>();
    render(<HaloButton><HaloText ref={ref} lang="zh-CN">{label}</HaloText></HaloButton>);
    expect(screen.getByRole("button", { name: label })).toBeInTheDocument();
    expect(ref.current).toHaveAttribute("lang", "zh-CN");
    const visual = ref.current!.querySelector("[aria-hidden=true]")!;
    expect(visual).toHaveTextContent(label);
    expect([...visual.children].map(node => node.textContent)).toEqual(["导", "出", "👩🏽‍💻", "e\u0301", "🇻🇳"]);
  });

  it("only replays when the label changes and never staggers longer than 200ms", () => {
    const value = "打".repeat(32);
    const { container, rerender } = render(<HaloText>{value}</HaloText>);
    const original = container.querySelector(".ef-halo-text-visual");
    rerender(<HaloText className="font-medium">{value}</HaloText>);
    expect(container.querySelector(".ef-halo-text-visual")).toBe(original);
    expect(container.querySelector<HTMLElement>(".ef-halo-glyph:last-child")!.style.getPropertyValue("--ef-halo-delay")).toBe("200ms");
    rerender(<HaloText>已完成</HaloText>);
    expect(container.querySelector(".ef-halo-text-visual")).not.toBe(original);
  });

  it("keeps disabled motion, long labels, joined scripts and unsupported browsers as native text", () => {
    const { container, rerender } = render(<HaloText motion="none">导出</HaloText>);
    const plain = (value: string) => {
      expect(container.firstElementChild?.children).toHaveLength(0);
      expect(container.firstElementChild?.textContent).toBe(value);
    };
    plain("导出");
    for (const label of ["عربي", "打".repeat(33)]) { rerender(<HaloText>{label}</HaloText>); plain(label); }
    const mockIntl = Object.create(Intl);
    Object.defineProperty(mockIntl, "Segmenter", { value: undefined });
    vi.stubGlobal("Intl", mockIntl);
    try { rerender(<HaloText>重试</HaloText>); plain("重试"); }
    finally { vi.unstubAllGlobals(); }
  });
});
