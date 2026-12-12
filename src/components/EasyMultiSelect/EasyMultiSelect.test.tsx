import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { EasyMultiSelect } from "./EasyMultiSelect";

const options = [
  { value: "admin", label: "Admin", description: "Full access" },
  { value: "viewer", label: "Viewer" },
  { value: "disabled", label: "Disabled", disabled: true },
];

describe("EasyMultiSelect", () => {
  it("renders selected badges and folded count", () => {
    render(<EasyMultiSelect value={["admin", "viewer"]} onChange={vi.fn()} options={options} maxCount={1} />);

    expect(screen.getByText("Admin")).toBeInTheDocument();
    expect(screen.getByText("+1")).toBeInTheDocument();
  });

  it("removes selected item from badge", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<EasyMultiSelect value={["admin"]} onChange={onChange} options={options} />);

    await user.click(screen.getByLabelText("multiSelect.removeOption"));
    expect(onChange).toHaveBeenCalledWith([]);
  });

  it("keeps keyboard selection on the same value when remote options reorder", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const props = { value: [], onChange, placeholder: "Groups", searchPlaceholder: "Find", onSearch: vi.fn() };
    const { rerender } = render(<EasyMultiSelect {...props} options={options} />);
    await user.click(screen.getByRole("button", { name: "Groups" }));
    await user.click(screen.getByPlaceholderText("Find"));
    await user.keyboard("{ArrowDown}");
    rerender(<EasyMultiSelect {...props} options={[options[1], options[0], options[2]]} />);
    await user.keyboard("{Enter}");
    expect(onChange).toHaveBeenCalledWith(["viewer"]);
  });

  it("toggles the focused option with Enter and Space", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<EasyMultiSelect value={["admin"]} onChange={onChange} options={options} placeholder="Groups" />);
    await user.click(screen.getByRole("button", { name: "Groups" }));
    const admin = screen.getByRole("button", { name: /^Admin/, pressed: true });
    const viewer = screen.getByRole("button", { name: "Viewer", pressed: false });
    admin.focus();
    await user.keyboard("{ArrowDown}{Enter}");
    expect(viewer).toHaveFocus();
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenLastCalledWith(["admin", "viewer"]);
    await user.keyboard("{ArrowDown} ");
    expect(viewer).toHaveFocus();
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onChange).toHaveBeenLastCalledWith(["admin", "viewer"]);
  });
});
