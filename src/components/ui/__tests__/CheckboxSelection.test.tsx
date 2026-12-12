import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { CheckboxCards, CheckboxCardItem } from "../checkbox-cards";
import { CheckboxGroup, CheckboxGroupItem } from "../checkbox-group";

describe.each([
  ["CheckboxGroup", CheckboxGroup, CheckboxGroupItem],
  ["CheckboxCards", CheckboxCards, CheckboxCardItem],
] as const)("%s mixed selection", (_, Group, Item) => {
  it("shows a dash for a partial group and a check after selecting all with the keyboard", async () => {
    const user = userEvent.setup();
    render(
      <Group allValues={["print", "scan"]} defaultValue={["print"]}>
        <Item parent aria-label="All" />
        <Item value="print" aria-label="Print" />
        <Item value="scan" aria-label="Scan" />
      </Group>,
    );

    const parent = screen.getByRole("checkbox", { name: "All" });
    const mark = () => parent.querySelector('[data-slot$="-indicator"] path[stroke="currentColor"]');
    expect(parent).toHaveAttribute("aria-checked", "mixed");
    expect(mark()).toHaveAttribute("d", "M5.252 12h13.496");
    await user.tab();
    expect(parent).toHaveFocus();
    await user.keyboard(" ");
    expect(parent).toBeChecked();
    expect(mark()).toHaveAttribute("d", "M5.252 12.7 10.2 18.63 18.748 5.37");
    expect(screen.getByRole("checkbox", { name: "Scan" })).toBeChecked();
  });
});
