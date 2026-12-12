import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Spinner as LegacySpinner } from "../../Spinner";
import { Spinner } from "../spinner";
import { ConfigProvider } from "../config-provider";
import { Button } from "../button";

describe("Spinner", () => {
  it("shares its implementation across both source paths and preserves SVG attributes and ref", () => {
    expect(Spinner).toBe(LegacySpinner);
    const ref = createRef<SVGSVGElement>();
    render(<Spinner size={32} strokeWidth={3} absoluteStrokeWidth color="tomato" className="custom"
      data-testid="indicator" aria-label="Loading jobs" ref={ref} />);
    const svg = screen.getByRole("status", { name: "Loading jobs" });
    expect(ref.current).toBe(svg);
    expect(svg).toHaveAttribute("width", "32");
    expect(svg).toHaveAttribute("height", "32");
    expect(svg).toHaveAttribute("stroke-width", "3");
    expect(svg).toHaveAttribute("color", "tomato");
    expect(svg).toHaveClass("custom");
    expect(svg.querySelectorAll('circle[vector-effect="non-scaling-stroke"]')).toHaveLength(2);
  });

  it("has a compact default, localized announcements, and a decorative mode", () => {
    const { rerender } = render(<Spinner />);
    expect(screen.getByRole("status", { name: "Loading" })).toHaveAttribute("width", "16");
    rerender(<ConfigProvider theme="light" locale="vi"><Spinner /></ConfigProvider>);
    expect(screen.getByRole("status", { name: "Đang tải" })).toBeInTheDocument();
    rerender(<p role="status">Refreshing <Spinner aria-hidden /></p>);
    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(screen.getByRole("status").querySelector("svg")).not.toHaveAttribute("aria-label");
  });

  it("preserves the accessible button name while the action is busy", () => {
    render(<Button loading>Save changes</Button>);
    const button = screen.getByRole("button", { name: "Save changes" });
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toBeDisabled();
    expect(button.querySelector('[data-slot="button-loading-indicator"]')).toHaveAttribute("aria-hidden", "true");
  });
});
