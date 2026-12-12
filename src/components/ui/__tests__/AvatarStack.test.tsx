import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { AvatarStack } from "../avatar-stack";

const team = [{id: "john", name: "John Lee"}, {id: "lan", name: "林岚"}, {id: "mai", name: "Mai"}];

it("announces complete member names and opens the overflow list by keyboard", async () => {
  const user = userEvent.setup();
  render(<AvatarStack items={team} label="排班" maxVisible={1} />);
  expect(screen.getByRole("img", {name: "John Lee"})).toHaveTextContent("JL");
  const more = screen.getByRole("button", {name: "查看其余 2 位成员"});
  await user.tab();
  expect(more).toHaveFocus();
  await user.keyboard("{Enter}");
  const popup = await screen.findByRole("dialog", {name: "排班"});
  expect(within(popup).getAllByRole("listitem").map(li => li.textContent)).toEqual(["林岚", "Mai"]);
  await user.keyboard("{Escape}");
  expect(more).toHaveFocus();
});

it("allows all members in overflow and omits the trigger when none are hidden", () => {
  const view = render(<AvatarStack items={team} label="排班" maxVisible={0} />);
  expect(screen.queryByRole("img")).not.toBeInTheDocument();
  expect(screen.getByRole("button")).toHaveTextContent("+3");
  view.rerender(<AvatarStack items={team} label="排班" />);
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
  expect(screen.getAllByRole("img")).toHaveLength(3);
});
