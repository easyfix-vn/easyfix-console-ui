import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ScrollArea } from "./scroll-area";
import { Table } from "./table";

describe("ScrollArea", () => {
  it("exposes the root and the independently named, axis-limited viewport", () => {
    const root = createRef<HTMLDivElement>();
    const viewport = createRef<HTMLDivElement>();
    render(<ScrollArea ref={root} viewportRef={viewport} orientation="vertical"
      viewportProps={{ role: "region", "aria-label": "Stations", tabIndex: -1 }}>Hanoi</ScrollArea>);
    expect(root.current).not.toBe(viewport.current);
    expect(viewport.current).toBe(screen.getByRole("region", { name: "Stations" }));
    expect(viewport.current).toHaveStyle({ overflowX: "hidden", overflowY: "auto" });
    expect(viewport.current).toHaveAttribute("tabindex", "-1");
  });

  it("preserves the native table ref and allows one outer viewport to own both axes", () => {
    const table = createRef<HTMLTableElement>();
    const viewport = createRef<HTMLDivElement>();
    const { container, rerender } = render(<Table aria-label="Orders" ref={table} viewportRef={viewport} />);
    expect(screen.getByRole("table", { name: "Orders" })).toBe(table.current);
    expect(viewport.current).toBe(screen.getByRole("region", { name: "Orders" }));
    expect(viewport.current).toHaveStyle({ overflowX: "auto", overflowY: "hidden" });
    rerender(<ScrollArea><Table ref={table} scrollable={false} /></ScrollArea>);
    expect(container.querySelectorAll('[data-slot="scroll-area-viewport"]')).toHaveLength(1);
    expect(table.current).toBe(screen.getByRole("table"));
  });
});
