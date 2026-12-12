import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StepItem, Steps } from "../steps";

describe("Steps", () => {
  it.each(["horizontal", "vertical"] as const)("preserves status precedence in %s progress", direction => {
    render(<Steps direction={direction} current={1} statuses={["completed", "active", "upcoming"]}>
      <StepItem title="创建" /><StepItem title="派送" /><StepItem title="签收" status="error" />
    </Steps>);
    const rows = screen.getAllByRole("listitem");
    expect(rows.map(row => row.dataset.status)).toEqual(["completed", "active", "error"]);
    expect(rows[1]).toHaveAttribute("aria-current", "step");
    expect(rows[2]).toHaveTextContent("异常");
  });

  it("starts static instructions at the specified number and supports custom markers", () => {
    const { rerender } = render(<Steps variant="timeline" start={3} marker="circle" line="dashed">
      <StepItem title="检查" description="核对仪表" /><StepItem title="登记" icon="✓" />
    </Steps>);
    expect(screen.getByRole("list")).toHaveAttribute("start", "3");
    expect(screen.getAllByRole("listitem")[0]).not.toHaveAttribute("aria-current");
    expect(screen.getByText("3")).toHaveAttribute("data-slot", "step-marker");
    expect(screen.getByText("✓")).toBeInTheDocument();
    rerender(<Steps variant="divided" background current={0}><StepItem title="检查" className="inspection" /></Steps>);
    expect(screen.getByRole("listitem")).toHaveClass("inspection");
    expect(screen.getByRole("listitem")).toHaveAttribute("aria-current", "step");
  });
});
