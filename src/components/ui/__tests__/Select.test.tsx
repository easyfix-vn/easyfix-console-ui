import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { EasyI18nProvider } from "@/i18n";
import {
  Cascader,
  SearchableSelect,
  Select, SelectTrigger, SelectValue, SelectPopup, SelectItem,
  type CascaderOption,
  type SelectOption,
} from "../select";

const options: SelectOption[] = [
  { value: "react", label: "React" },
  { value: "vue", label: "Vue" },
  { value: "svelte", label: "Svelte" },
];

function selectControls() {
  return <><SelectTrigger aria-label="Status"><SelectValue placeholder="Choose" /></SelectTrigger>
    <SelectPopup><SelectItem value="active">Active</SelectItem></SelectPopup></>;
}

describe("Select clearing", () => {
  it("clears an uncontrolled value from the keyboard without opening or submitting", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const onValueChange = vi.fn();
    render(<EasyI18nProvider locale="en-US"><form onSubmit={onSubmit}>
      <Select defaultValue="active" onValueChange={onValueChange}>{selectControls()}</Select>
    </form></EasyI18nProvider>);
    const trigger = screen.getByRole("combobox", { name: "Status" });
    const clear = screen.getByRole("button", { name: "Clear" });
    expect(trigger).not.toContainElement(clear);
    await user.tab();
    expect(trigger).toHaveFocus();
    await user.tab();
    expect(clear).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(null, expect.anything());
    expect(trigger).toHaveTextContent("Choose");
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("requests an empty array for controlled multi-selects, waits for props and permits cancellation", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const view = (value: string[]) => <EasyI18nProvider locale="en-US">
      <Select multiple value={value} onValueChange={onValueChange}>{selectControls()}</Select>
    </EasyI18nProvider>;
    const { rerender } = render(view(["active"]));
    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith([], expect.anything());
    expect(screen.getByRole("button", { name: "Clear" })).toBeInTheDocument();
    rerender(view([]));
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
    rerender(<EasyI18nProvider locale="en-US"><Select key="uncontrolled" defaultValue="active"
      onValueChange={(_value, details) => details.cancel()}>{selectControls()}</Select></EasyI18nProvider>);
    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(screen.getByRole("combobox")).toHaveTextContent("Active");
  });

  it.each([{ disabled: true }, { readOnly: true }, { clearable: false }, { defaultValue: "" }])(
    "omits the clear command for %j", (props) => {
      render(<EasyI18nProvider locale="en-US"><Select defaultValue="active" {...props}>{selectControls()}</Select></EasyI18nProvider>);
      expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
    },
  );

  it("preserves numeric zero as a selected value", () => {
    render(<EasyI18nProvider locale="en-US"><Select defaultValue={0}><SelectTrigger><SelectValue /></SelectTrigger>
      <SelectPopup><SelectItem value={0}>Zero</SelectItem></SelectPopup></Select></EasyI18nProvider>);
    expect(screen.getByRole("combobox")).toHaveTextContent("Zero");
    expect(screen.getByRole("button", { name: "Clear" })).toBeInTheDocument();
  });
});

describe("SearchableSelect", () => {
  it("filters only when open, preserving group and item order", async () => {
    const user = userEvent.setup();
    const filter = vi.fn(() => true);
    render(
      <EasyI18nProvider locale="en-US">
        <SearchableSelect filter={filter} options={[
          { ...options[0], group: "A" },
          { ...options[1], group: "B" },
          { ...options[2], group: "A" },
        ]} />
      </EasyI18nProvider>,
    );
    expect(filter).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Select an option" }));
    expect(filter).toHaveBeenCalledTimes(3);
    expect(screen.getByRole("textbox", { name: "Search..." })).toBeInTheDocument();
    const groups = document.querySelectorAll("[data-slot=select-search-group]");
    expect(groups).toHaveLength(2);
    expect(groups[0]).toHaveTextContent("AReactSvelte");
    expect(groups[1]).toHaveTextContent("BVue");
  });

  it("localizes the empty state and honors custom translations", async () => {
    const user = userEvent.setup();
    render(
      <EasyI18nProvider locale="vi" messages={{ select: { placeholder: "Chọn nhóm" } }}>
        <SearchableSelect options={[]} />
      </EasyI18nProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Chọn nhóm" }));
    expect(screen.getByRole("status")).toHaveTextContent("Không có kết quả phù hợp");
  });

  it("filters options and commits selected value", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <SearchableSelect
        options={options}
        onValueChange={onValueChange}
        placeholder="选择框架"
      />,
    );

    await user.click(screen.getByText("选择框架"));
    await user.type(screen.getByPlaceholderText("搜索..."), "vu");
    await user.click(screen.getByText("Vue"));

    expect(onValueChange).toHaveBeenCalledWith("vue", options[1]);
  });

  it("supports custom fuzzy filter", async () => {
    const user = userEvent.setup();

    render(
      <SearchableSelect
        options={[
          { value: "beijing", label: "北京", searchText: "beijing" },
          { value: "shanghai", label: "上海", searchText: "shanghai" },
        ]}
        filter={(option, query) =>
          (option.searchText ?? "").toLowerCase().startsWith(query.toLowerCase())
        }
        placeholder="选择城市"
      />,
    );

    await user.click(screen.getByText("选择城市"));
    await user.type(screen.getByPlaceholderText("搜索..."), "bei");

    expect(screen.getByText("北京")).toBeInTheDocument();
    expect(screen.queryByText("上海")).not.toBeInTheDocument();
  });

  it("applies the search spacing to the input instead of the outer control", async () => {
    const user = userEvent.setup();

    render(<SearchableSelect options={options} placeholder="选择框架" />);

    await user.click(screen.getByText("选择框架"));

    const input = screen.getByPlaceholderText("搜索...");
    expect(input).toHaveClass("!ps-2");
  });

  it("can render a compact trigger value without changing option labels", async () => {
    const user = userEvent.setup();

    render(
      <SearchableSelect
        defaultValue="react"
        options={options}
        renderValue={(option) => `已选：${option.label}`}
      />,
    );

    const trigger = screen.getByRole("button", { name: /已选：React/ });
    expect(trigger).toHaveTextContent("已选：React");
    await user.click(trigger);
    expect(screen.getByRole("dialog")).toHaveTextContent("React");
    expect(screen.getByRole("dialog")).not.toHaveTextContent("已选：React");
  });
});

const cascaderOptions: CascaderOption[] = [
  {
    value: "china",
    label: "中国",
    children: [
      {
        value: "guangdong",
        label: "广东",
        children: [{ value: "shenzhen", label: "深圳" }],
      },
    ],
  },
];

describe("Cascader", () => {
  it("commits the selected leaf path", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <Cascader
        options={cascaderOptions}
        onValueChange={onValueChange}
        placeholder="选择区域"
      />,
    );

    await user.click(screen.getByText("选择区域"));
    await user.click(screen.getByText("中国"));
    await user.click(screen.getByText("广东"));
    await user.click(screen.getByText("深圳"));

    expect(onValueChange).toHaveBeenCalledWith(
      ["china", "guangdong", "shenzhen"],
      [
        cascaderOptions[0],
        cascaderOptions[0].children?.[0],
        cascaderOptions[0].children?.[0].children?.[0],
      ],
    );
  });

  it("renders compact columns without horizontal panel scrolling", async () => {
    const user = userEvent.setup();

    render(<Cascader options={cascaderOptions} placeholder="选择区域" />);

    await user.click(screen.getByText("选择区域"));
    await user.click(screen.getByText("中国"));

    const panel = screen.getByRole("button", { name: "中国" }).closest(
      '[data-slot="cascader-panel"]',
    );

    expect(panel).toBeInTheDocument();
    expect(panel).not.toHaveClass("overflow-x-auto");
    expect(panel?.querySelectorAll('[data-slot="cascader-column"]')).toHaveLength(2);
  });
});
