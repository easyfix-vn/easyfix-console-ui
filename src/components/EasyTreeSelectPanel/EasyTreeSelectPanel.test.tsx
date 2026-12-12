import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { EasyTreeSelectPanel } from "./EasyTreeSelectPanel";

describe("EasyTreeSelectPanel", () => {
  it("reveals matching branches during search and restores a folded branch after clearing", async () => {
    const user = userEvent.setup();
    const city = { id: "hanoi", label: "河内", children: [
      { id: "west", label: <span>西湖站</span>, searchText: "西湖站 West Lake" },
      { id: "east", label: "东站" },
    ] };
    const data = [city, { id: "south", label: "南区" }];
    const select = vi.fn();
    const panel = (query: string) => <EasyTreeSelectPanel treeData={data} searchQuery={query} onSelect={select} />;
    const { rerender } = render(panel(""));
    await user.click(screen.getByRole("button", { expanded: true }));
    rerender(panel(" lake "));
    const parent = screen.getByRole("button", { name: "河内" });
    const match = screen.getByRole("button", { name: "西湖站" });
    expect(screen.queryByRole("button", { name: "东站" })).toBeNull();
    expect(screen.queryByRole("button", { name: "南区" })).toBeNull();
    parent.focus();
    await user.keyboard("{ArrowRight}{Enter}");
    expect(match).toHaveFocus();
    expect(select).toHaveBeenCalledWith(city.children[0]);
    await user.keyboard("{ArrowLeft}");
    expect(parent).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(screen.queryByRole("button", { name: "西湖站" })).toBeNull();
    rerender(panel(""));
    expect(screen.queryByRole("button", { name: "西湖站" })).toBeNull();
    expect(screen.getByRole("button", { name: "南区" })).toBeVisible();
    rerender(panel(" lake "));
    expect(screen.getByRole("button", { name: "西湖站" })).toBeVisible();
  });

  it("moves among enabled flat categories without changing selection until activation", async () => {
    const user = userEvent.setup();
    const select = vi.fn();
    const categories = [{ id: "a", label: "A" }, { id: "b", label: "B", disabled: true }, { id: "c", label: "C" }];
    render(<EasyTreeSelectPanel treeData={categories} selected="a" onSelect={select} />);
    const first = screen.getByRole("button", { name: "A" });
    first.focus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("button", { name: "C" })).toHaveFocus();
    expect(select).not.toHaveBeenCalled();
    await user.keyboard("{Enter}{Home}");
    expect(select).toHaveBeenCalledWith(categories[2]);
    expect(first).toHaveFocus();
  });

  it("selects and expands nodes with the keyboard", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <EasyTreeSelectPanel
        treeData={[
          {
            id: "team",
            label: "Team",
            children: [{ id: "member", label: "Member" }],
          },
          { id: "disabled", label: "Disabled", disabled: true },
        ]}
        onSelect={onSelect}
      />,
    );

    const team = screen.getByRole("button", { name: "Team" });
    team.focus();
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: "team" }));

    const toggle = screen.getByRole("button", { expanded: true });
    expect(screen.getByRole("button", { name: "Member" })).toBeInTheDocument();
    toggle.focus();
    await user.keyboard(" ");
    expect(screen.queryByRole("button", { name: "Member" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Disabled" })).toBeDisabled();
  });
});
