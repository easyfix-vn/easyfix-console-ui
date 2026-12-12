import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { Card } from "../ui/card";
import { EasyPageLayout } from "../EasyPageLayout";
import { TextureOverlay, type TextureType } from "./index";

const patterns = [
  "dots", "grid", "noise", "crosshatch", "diagonal", "radialDots", "scatteredDots",
  "halftone", "triangular", "chevron", "paperGrain", "horizontalLines", "verticalLines",
] as const satisfies Exclude<TextureType, "none">[];

describe("TextureOverlay", () => {
  it.each(patterns)("renders %s as a purely decorative pattern", texture => {
    const { container } = render(<TextureOverlay texture={texture} />);
    const layer = container.firstElementChild;
    expect(layer).toHaveAttribute("data-texture", texture);
    expect(layer).toHaveAttribute("aria-hidden", "true");
    expect(layer).not.toHaveAttribute("tabindex");
  });

  it("forwards className and ref, bounds opacity and removes the none pattern", () => {
    const ref = createRef<HTMLDivElement>();
    const { rerender, container } = render(<TextureOverlay ref={ref} texture="dots" opacity={0} className="text-primary" />);
    expect(ref.current).toBe(container.firstElementChild);
    expect(ref.current).toHaveClass("text-primary");
    expect(ref.current).toHaveStyle({ opacity: "0" });
    rerender(<TextureOverlay ref={ref} texture="grid" opacity={1.5} />);
    expect(ref.current).toHaveStyle({ opacity: "1" });
    rerender(<TextureOverlay ref={ref} texture="grid" opacity={-1} />);
    expect(ref.current).toHaveStyle({ opacity: "0" });
    rerender(<TextureOverlay ref={ref} texture="grid" opacity={Number.NaN} />);
    expect(ref.current?.style.opacity).toBe("");
    rerender(<TextureOverlay ref={ref} texture="none" />);
    expect(ref.current).toBeNull();
    expect(container).toBeEmptyDOMElement();
  });

  it("allows an explicit card pattern and preserves the button's accessible name", () => {
    const save = vi.fn();
    const { container } = render(<Card><TextureOverlay texture="paperGrain" opacity={0.3} />
      <button onClick={save}>Save settings</button></Card>);
    expect(container.querySelector("[data-slot=card] > [data-texture=paperGrain]")).toHaveStyle({ opacity: "0.3" });
    fireEvent.click(screen.getByRole("button", { name: "Save settings" }));
    expect(save).toHaveBeenCalledOnce();
  });
});

describe("workspace texture", () => {
  it("defaults to one dot layer in the workspace, outside navigation, the scroll owner and auxiliary slots", () => {
    const { container } = render(<EasyPageLayout rail="Apps" header="Tags" sidebar="Menu" aside="Help" footer="Status">
      <Card>Overview</Card></EasyPageLayout>);
    const layer = container.querySelector("[data-slot=texture-overlay]");
    expect(layer).toHaveAttribute("data-texture", "dots");
    expect(layer?.parentElement).toBe(screen.getByRole("main").parentElement);
    expect(layer?.nextElementSibling).toBe(screen.getByRole("main"));
    expect(container.querySelectorAll("[data-slot=texture-overlay]")).toHaveLength(1);
  });

  it("keeps the same scroll landmark and its content when changing or removing the pattern", () => {
    const ui = (texture: TextureType) => <EasyPageLayout contentAs="div" contentLabel="Cases"
      workspaceTexture={texture} workspaceTextureOpacity={0.52}><input aria-label="Draft" /></EasyPageLayout>;
    const { container, rerender } = render(ui("grid"));
    const region = screen.getByRole("region", { name: "Cases" });
    region.scrollTop = 150;
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "EF" } });
    expect(container.querySelector("[data-texture=grid]")).toHaveStyle({ opacity: "0.52" });
    rerender(ui("none"));
    expect(container.querySelector("[data-slot=texture-overlay]")).toBeNull();
    expect(screen.getByRole("region", { name: "Cases" })).toBe(region);
    expect(region.scrollTop).toBe(150);
    expect(screen.getByRole("textbox")).toHaveValue("EF");
  });
});
