import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { EasyI18nProvider } from "@/i18n";
import { Uptime, type UptimePeriod } from "../uptime";

const periods: UptimePeriod[] = [
  { id: "a", label: "1 日", status: "none" },
  { id: "b", label: "2 日", status: "degraded", detail: "队列延迟" },
  { id: "c", label: "3 日", status: "down" },
];

it("distinguishes missing samples and empty history, and supports a completely static strip", () => {
  const view = render(<Uptime periods={[]} label="网关" />);
  expect(screen.getByRole("status")).toHaveTextContent("暂无监测记录");
  view.rerender(<Uptime periods={periods} label="网关" showTooltip={false} />);
  expect(screen.getByRole("list", { name: "网关" })).toBeInTheDocument();
  expect(screen.getAllByRole("listitem")[0]).toHaveTextContent("1 日 · 无监测数据");
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});

it("shows the specific hovered period, including its details, without selecting it", async () => {
  const select = vi.fn();
  const user = userEvent.setup();
  render(<Uptime periods={periods} label="网关" onPeriodSelect={select} />);
  await user.hover(screen.getByRole("button", {name: /2 日/}));
  const popup = await screen.findByRole("tooltip");
  expect(popup).toHaveTextContent("2 日");
  expect(popup).toHaveTextContent("性能下降");
  expect(popup).toHaveTextContent("队列延迟");
  expect(select).not.toHaveBeenCalled();
  await user.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
});

it("keeps one tab stop, moves with arrows and endpoints, and selects with Enter", async () => {
  const choose = vi.fn();
  const user = userEvent.setup();
  const view = render(<Uptime periods={periods} label="网关" showTooltip={false} onPeriodSelect={choose} selectedPeriodId="b" />);
  const buttons = screen.getAllByRole("button");
  await user.tab();
  expect(buttons[0]).toHaveFocus();
  await user.keyboard("{End}{ArrowLeft}{Enter}");
  expect(buttons[1]).toHaveFocus();
  expect(buttons[1]).toHaveAttribute("aria-pressed", "true");
  expect(choose).toHaveBeenCalledWith(periods[1]);
  expect(buttons.map(button => button.tabIndex)).toEqual([-1, 0, -1]);
  await user.keyboard("{Home}");
  expect(buttons[0]).toHaveFocus();
  view.rerender(<Uptime periods={periods.slice(1)} label="网关" showTooltip={false} onPeriodSelect={choose} />);
  expect(screen.getAllByRole("button")[0]).toHaveAttribute("tabindex", "0");
});

it("exposes default details when a keyboard user reaches the timeline", async () => {
  const user = userEvent.setup();
  render(<Uptime periods={periods} label="网关" />);
  await user.tab();
  expect(screen.getAllByRole("button")[0]).toHaveFocus();
  expect(await screen.findByRole("tooltip")).toHaveTextContent("无监测数据");
  await user.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
});

it("opens custom details on tap without a hover or a selection handler", async () => {
  const user = userEvent.setup();
  render(<Uptime periods={periods} label="网关" renderTooltip={period => <strong>记录 {period.id}</strong>} />);
  const button = screen.getByRole("button", { name: /2 日/ });
  await user.pointer([{keys: "[TouchA>]", target: button}, {keys: "[/TouchA]"}]);
  expect(await screen.findByRole("tooltip")).toHaveTextContent("记录 b");
});

it("localizes the legend, labels endpoints once and preserves native activation without tooltips", async () => {
  const choose = vi.fn();
  render(<EasyI18nProvider locale="en-US"><Uptime label="Gateway" periods={periods.slice(0, 1)}
    size="sm" showTooltip={false} showRange showLegend onPeriodSelect={choose} /></EasyI18nProvider>);
  expect(screen.getByRole("list", {name: "Monitoring status legend"})).toBeInTheDocument();
  expect(screen.getAllByText("1 日")).toHaveLength(1);
  fireEvent.click(screen.getByRole("button", {name: /1 日/}));
  expect(choose).toHaveBeenCalledWith(periods[0]);
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
});
