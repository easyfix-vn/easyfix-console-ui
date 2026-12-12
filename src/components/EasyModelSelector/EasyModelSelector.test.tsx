import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { EasyModelSelector } from "./EasyModelSelector";

describe("EasyModelSelector", () => {
  it("renders the default model tier", () => {
    render(<EasyModelSelector />);

    expect(screen.getByText("Medium")).toBeInTheDocument();
    expect(screen.getByText("GPT-5.4")).toBeInTheDocument();
  });

  it("commits selected option from popup", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(<EasyModelSelector onValueChange={onValueChange} />);

    await user.click(screen.getByText("Medium"));
    await user.click(screen.getByRole("option", { name: /Ultra/ }));

    expect(onValueChange).toHaveBeenCalledWith(
      "ultra",
      expect.objectContaining({ value: "ultra" }),
      4,
    );
  });

  it("supports keyboard adjustment on the slider", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <EasyModelSelector value="medium" onValueChange={onValueChange} />,
    );

    await user.click(screen.getByText("Medium"));
    screen.getByRole("slider").focus();
    await user.keyboard("{ArrowRight}");

    expect(onValueChange).toHaveBeenCalledWith(
      "high",
      expect.objectContaining({ value: "high" }),
      2,
    );
  });

  it("skips disabled tiers in the direction of keyboard travel", async () => {
    const user = userEvent.setup();
    const options = [
      { value: "first", label: "First" },
      { value: "second", label: "Second", disabled: true },
      { value: "third", label: "Third" },
      { value: "last", label: "Last", disabled: true },
    ];
    render(<EasyModelSelector defaultValue="first" options={options} />);
    await user.click(screen.getByText("First"));
    const slider = screen.getByRole("slider");
    slider.focus();
    await user.keyboard("{ArrowRight}");
    expect(slider).toHaveAttribute("aria-valuetext", "Third");
    await user.keyboard("{ArrowLeft}");
    expect(slider).toHaveAttribute("aria-valuetext", "First");
    await user.keyboard("{End}");
    expect(slider).toHaveAttribute("aria-valuetext", "Third");
  });
});
