import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import {
  EasySearchTable,
  type ColumnDef,
  type EasySearchTableEmptyContext,
  type EasySearchTableExportContext,
  type SearchFieldDef,
} from "./EasySearchTable";
import { EasyI18nProvider } from "@/i18n";

const observeForm = vi.fn();

function setViewportWidth(width: number) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: vi.fn((query: string) => {
      const minWidth = Number(query.match(/min-width:\s*(\d+)px/)?.[1] ?? 0);
      const maxWidth = Number(query.match(/max-width:\s*(\d+)px/)?.[1] ?? Infinity);

      return {
        matches: width >= minWidth && width <= maxWidth,
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      };
    }),
  });
}

type MockRecord = {
  id: string;
  name: string;
  status: string;
};

const mockData: MockRecord[] = [
  { id: "1", name: "Alice", status: "active" },
  { id: "2", name: "Bob", status: "inactive" },
  { id: "3", name: "Charlie", status: "active" },
];

const columns: ColumnDef<MockRecord>[] = [
  { key: "id", headerKey: "ID", width: 60 },
  { key: "name", headerKey: "Name" },
  { key: "status", headerKey: "Status" },
];

const searchFields: SearchFieldDef[] = [
  { key: "name", labelKey: "Name", type: "input", placeholder: "Search name" },
];

const defaultProps = {
  columns,
  searchFields,
  data: mockData,
  total: mockData.length,
  page: 1,
  pageSize: 10,
  onSearch: vi.fn(),
};

function renderWithI18n(ui: ReactElement) {
  return render(
    <EasyI18nProvider locale="en-US">
      {ui}
    </EasyI18nProvider>,
  );
}

describe("EasySearchTable", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setViewportWidth(390);
    vi.stubGlobal("ResizeObserver", class {
      observe(target: Element) {
        if (target.getAttribute("data-slot") === "easy-search-form-root") observeForm(target);
      }
      unobserve() {}
      disconnect() {}
    });
  });

  afterEach(() => vi.unstubAllGlobals());

  it("renders table headers", () => {
    render(<EasySearchTable {...defaultProps} />);
    const table = screen.getByRole("table");
    expect(within(table).getByText("ID")).toBeInTheDocument();
    expect(within(table).getByText("Name")).toBeInTheDocument();
    expect(within(table).getByText("Status")).toBeInTheDocument();
  });

  it("renders data rows", () => {
    render(<EasySearchTable {...defaultProps} />);
    expect(screen.getByText("Alice")).toBeInTheDocument();
    expect(screen.getByText("Bob")).toBeInTheDocument();
    expect(screen.getByText("Charlie")).toBeInTheDocument();
  });

  it("omits the search form when no search fields are configured", () => {
    const { container } = renderWithI18n(
      <EasySearchTable {...defaultProps} searchFields={[]} />,
    );

    expect(container.querySelector('[data-slot="easy-search-form"]')).not.toBeInTheDocument();
  });

  it("shows total count", () => {
    render(<EasySearchTable {...defaultProps} />);
    expect(screen.getByText(/3/)).toBeInTheDocument();
  });

  it("renders skeleton when loading", () => {
    render(<EasySearchTable {...defaultProps} loading />);
    expect(screen.queryByText("Alice")).not.toBeInTheDocument();
  });

  it("renders a custom action through toolbarActions", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    render(<EasySearchTable {...defaultProps} toolbarActions={<button onClick={onAdd}>Add</button>} />);
    await user.click(screen.getByRole("button", { name: "Add" }));
    expect(onAdd).toHaveBeenCalledOnce();
  });

  it("does not rerender cells on search drafts or page jump input, but refreshes updated rows", () => {
    const renderName = vi.fn((value: unknown) => String(value));
    const defs = [{ key: "name", headerKey: "Name", render: renderName }];
    const table = (data: MockRecord[]) => (
      <EasyI18nProvider locale="en-US">
        <EasySearchTable {...defaultProps} columns={defs} data={data} searchMode="manual" />
      </EasyI18nProvider>
    );
    const { rerender } = render(table(mockData));
    expect(renderName).toHaveBeenCalledTimes(mockData.length);
    fireEvent.change(screen.getByPlaceholderText("Search name"), { target: { value: "Ali" } });
    fireEvent.change(screen.getByRole("spinbutton"), { target: { value: "2" } });
    expect(renderName).toHaveBeenCalledTimes(mockData.length);
    rerender(table([{ ...mockData[0], name: "Alicia" }]));
    expect(screen.getByRole("cell", { name: "Alicia" })).toBeInTheDocument();
    expect(renderName).toHaveBeenCalledTimes(mockData.length + 1);
  });

  it.each(["card", "list"] as const)("does not rerender %s items on drafts or jump input", (view) => {
    const renderItem = vi.fn((record: MockRecord) => record.name);
    const table = (data: MockRecord[]) => (
      <EasySearchTable
        {...defaultProps}
        data={data}
        defaultView={view}
        searchMode="manual"
        renderCard={renderItem}
        renderListItem={renderItem}
      />
    );
    const { rerender } = render(table(mockData));
    expect(renderItem).toHaveBeenCalledTimes(mockData.length);
    fireEvent.change(screen.getByPlaceholderText("Search name"), { target: { value: "Ali" } });
    fireEvent.change(screen.getByRole("spinbutton"), { target: { value: "2" } });
    expect(renderItem).toHaveBeenCalledTimes(mockData.length);

    rerender(table([{ ...mockData[0], name: "Alicia" }]));
    expect(screen.getByText("Alicia")).toBeInTheDocument();
    expect(renderItem).toHaveBeenCalledTimes(mockData.length + 1);
  });

  it("refreshes the default card labels on locale changes", () => {
    const defs = [columns[0], { ...columns[1], headerKey: "actions.search" }];
    const table = (locale: "zh-CN" | "en-US") => (
      <EasyI18nProvider locale={locale}>
        <EasySearchTable {...defaultProps} columns={defs} searchFields={[]} views={["card"]} />
      </EasyI18nProvider>
    );
    const { rerender } = render(table("en-US"));
    expect(screen.getAllByText("Search")).toHaveLength(mockData.length);
    rerender(table("zh-CN"));
    expect(screen.getAllByText("搜索")).toHaveLength(mockData.length);
  });

  it("supports sorting by keyboard and reports the active sort direction", async () => {
    const user = userEvent.setup();
    const onSort = vi.fn();
    render(<EasySearchTable {...defaultProps} columns={[{ key: "name", headerKey: "Name", sortable: true }]} onSort={onSort} />);
    const header = screen.getByRole("columnheader", { name: "Name" });
    within(header).getByRole("button").focus();
    await user.keyboard("{Enter}");
    expect(header).toHaveAttribute("aria-sort", "ascending");
    await user.keyboard(" ");
    expect(header).toHaveAttribute("aria-sort", "descending");
    expect(screen.getAllByRole("cell")[0]).toHaveTextContent("Charlie");
    await user.keyboard("{Enter}");
    expect(header).not.toHaveAttribute("aria-sort");
    expect(onSort).toHaveBeenLastCalledWith({ key: "name", order: null });
  });

  it("renders export button when showExport is true", () => {
    render(<EasySearchTable {...defaultProps} showExport />);
    expect(
      screen.getByRole("button", { name: /export|导出/i }),
    ).toBeInTheDocument();
  });

  it("only searches when submitted conditions have changed", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    renderWithI18n(
      <EasySearchTable
        {...defaultProps}
        searchMode="manual"
        onSearch={onSearch}
      />,
    );

    await user.type(screen.getByPlaceholderText("Search name"), "Alice");
    const searchBtn = screen.getByRole("button", { name: "Search" });

    await user.click(searchBtn);
    await user.click(searchBtn);

    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith(
      expect.objectContaining({ page: 1, pageSize: 10, name: "Alice" }),
    );
  });

  it("treats equivalent Date values in new search objects as unchanged", () => {
    const onSearch = vi.fn();
    const rangeFields: SearchFieldDef[] = [
      {
        key: "range",
        labelKey: "Range",
        type: "custom",
        render: (_value, onChange) => (
          <button
            type="button"
            onClick={() =>
              onChange({
                from: new Date("2026-07-01T00:00:00.000Z"),
                to: new Date("2026-07-02T00:00:00.000Z"),
              })
            }
          >
            Pick range
          </button>
        ),
      },
    ];

    render(
      <EasySearchTable
        {...defaultProps}
        searchFields={rangeFields}
        searchThrottleMs={0}
        onSearch={onSearch}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Pick range" }));
    fireEvent.click(screen.getByRole("button", { name: "Pick range" }));

    expect(onSearch).toHaveBeenCalledTimes(1);
  });

  it("throttles rapid searches and submits the latest conditions", () => {
    vi.useFakeTimers();

    try {
      const onSearch = vi.fn();
      const throttledFields: SearchFieldDef[] = [
        {
          key: "flag",
          labelKey: "Flag",
          type: "custom",
          render: (_value, onChange) => (
            <>
              <button type="button" onClick={() => onChange("first")}>
                First value
              </button>
              <button type="button" onClick={() => onChange("latest")}>
                Latest value
              </button>
            </>
          ),
        },
      ];

      render(
        <EasySearchTable
          {...defaultProps}
          searchFields={throttledFields}
          searchThrottleMs={300}
          onSearch={onSearch}
        />,
      );

      fireEvent.click(screen.getByRole("button", { name: "First value" }));
      fireEvent.click(screen.getByRole("button", { name: "Latest value" }));

      expect(onSearch).toHaveBeenCalledTimes(1);
      expect(onSearch).toHaveBeenLastCalledWith(
        expect.objectContaining({ flag: "first" }),
      );

      act(() => vi.advanceTimersByTime(299));
      expect(onSearch).toHaveBeenCalledTimes(1);

      act(() => vi.advanceTimersByTime(1));
      expect(onSearch).toHaveBeenCalledTimes(2);
      expect(onSearch).toHaveBeenLastCalledWith(
        expect.objectContaining({ flag: "latest" }),
      );
    } finally {
      vi.runOnlyPendingTimers();
      vi.useRealTimers();
    }
  });

  it("auto searches when input loses focus by default", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    render(<EasySearchTable {...defaultProps} onSearch={onSearch} />);

    await user.type(screen.getByPlaceholderText("Search name"), "Alice");
    expect(onSearch).not.toHaveBeenCalled();

    await user.tab();

    expect(onSearch).toHaveBeenCalledWith(
      expect.objectContaining({ page: 1, pageSize: 10, name: "Alice" }),
    );
  });

  it("clears input search field with a clear icon button", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    renderWithI18n(<EasySearchTable {...defaultProps} onSearch={onSearch} />);

    const input = screen.getByPlaceholderText("Search name");
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
    await user.type(input, "Alice");

    await user.click(screen.getByRole("button", { name: "Clear" }));

    expect(input).toHaveValue("");
    expect(onSearch).toHaveBeenCalledWith(
      expect.objectContaining({ page: 1, pageSize: 10, name: "" }),
    );
  });

  it("renders an all option with empty value before select options", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    const selectFields: SearchFieldDef[] = [
      {
        key: "status",
        labelKey: "Status",
        type: "select",
        placeholder: "Select status",
        options: [
          { label: "Active", value: "active" },
          { label: "Inactive", value: "inactive" },
        ],
      },
    ];

    renderWithI18n(
      <EasySearchTable
        {...defaultProps}
        searchFields={selectFields}
        onSearch={onSearch}
        searchThrottleMs={0}
      />,
    );

    await user.click(screen.getByText("Select status"));

    const options = screen.getAllByRole("option");
    expect(options[0]).toHaveTextContent("All");

    await user.click(options[0]);

    expect(onSearch).toHaveBeenCalledWith(
      expect.objectContaining({ page: 1, pageSize: 10, status: "" }),
    );
  });

  it("clears a select filter to an empty value", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    const selectFields: SearchFieldDef[] = [
      {
        key: "status",
        labelKey: "Status",
        type: "select",
        placeholder: "Select status",
        options: [{ label: "Active", value: "active" }],
      },
    ];

    const { container } = renderWithI18n(
      <EasySearchTable
        {...defaultProps}
        searchFields={selectFields}
        onSearch={onSearch}
        searchThrottleMs={0}
      />,
    );

    const searchForm = container.querySelector('[data-slot="easy-search-form"]');
    expect(searchForm).toBeTruthy();

    await user.click(screen.getByText("Select status"));
    await user.click(await screen.findByRole("option", { name: "Active" }));
    await user.click(within(searchForm!).getByRole("button", { name: "Clear" }));

    expect(onSearch).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 1, pageSize: 10, status: "" }),
    );
  });

  it("preserves submitted filters when paging without applying manual drafts", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    renderWithI18n(
      <EasySearchTable
        {...defaultProps}
        total={30}
        searchMode="manual"
        searchThrottleMs={0}
        onSearch={onSearch}
      />,
    );

    const input = screen.getByPlaceholderText("Search name");
    await user.type(input, "Alice");
    await user.click(screen.getByRole("button", { name: "Search" }));
    await user.clear(input);
    await user.type(input, "Bob");
    await user.click(screen.getByRole("button", { name: "Next page" }));

    expect(onSearch).toHaveBeenLastCalledWith({ name: "Alice", page: 2, pageSize: 10 });
    expect(input).toHaveValue("Bob");
  });

  it("uses submitted filters for page-size changes and later submits the draft", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    renderWithI18n(
      <EasySearchTable
        {...defaultProps}
        total={50}
        searchMode="manual"
        searchThrottleMs={0}
        onSearch={onSearch}
      />,
    );

    const input = screen.getByPlaceholderText("Search name");
    await user.type(input, "Alice");
    await user.click(screen.getByRole("button", { name: "Search" }));
    await user.clear(input);
    await user.type(input, "Bob");
    await user.click(screen.getByRole("combobox", { name: "Rows per page" }));
    await user.click(await screen.findByRole("option", { name: "20 / page" }));

    expect(onSearch).toHaveBeenLastCalledWith({ name: "Alice", page: 1, pageSize: 20 });

    await user.click(screen.getByRole("button", { name: "Search" }));
    expect(onSearch).toHaveBeenLastCalledWith({ name: "Bob", page: 1, pageSize: 20 });
  });

  it("auto searches when custom fields change", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    const customFields: SearchFieldDef[] = [
      {
        key: "flag",
        labelKey: "Flag",
        type: "custom",
        render: (_value, onChange) => (
          <button type="button" onClick={() => onChange("enabled")}>
            Pick flag
          </button>
        ),
      },
    ];

    render(
      <EasySearchTable
        {...defaultProps}
        searchFields={customFields}
        onSearch={onSearch}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Pick flag" }));

    expect(onSearch).toHaveBeenCalledWith(
      expect.objectContaining({ page: 1, pageSize: 10, flag: "enabled" }),
    );
  });

  it("does not auto search in manual mode", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    const customFields: SearchFieldDef[] = [
      {
        key: "flag",
        labelKey: "Flag",
        type: "custom",
        render: (_value, onChange) => (
          <button type="button" onClick={() => onChange("enabled")}>
            Pick flag
          </button>
        ),
      },
    ];

    render(
      <EasySearchTable
        {...defaultProps}
        searchFields={customFields}
        searchMode="manual"
        onSearch={onSearch}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Pick flag" }));
    expect(onSearch).not.toHaveBeenCalled();

    const searchBtn = screen.getAllByRole("button").find(
      (btn) => btn.textContent?.includes("search") || btn.textContent?.includes("搜索")
    );
    if (!searchBtn) throw new Error("Search button not found");

    await user.click(searchBtn);

    expect(onSearch).toHaveBeenCalledWith(
      expect.objectContaining({ page: 1, pageSize: 10, flag: "enabled" }),
    );
  });

  it("keeps query commands in the form and tabs through result actions in visual order", async () => {
    const user = userEvent.setup();
    const { container } = renderWithI18n(
      <EasySearchTable {...defaultProps} toolbarStart={<button>Create</button>}
        toolbarEnd={<button>Refresh</button>} toolbarActions={<button>Old create</button>} />,
    );
    const form = container.querySelector('[data-slot="easy-search-form-root"]')!;
    const toolbar = screen.getByRole("group", { name: "Table actions" });
    expect(form.nextElementSibling).toBe(toolbar);
    expect(toolbar.nextElementSibling).toHaveAttribute("data-slot", "easy-search-table-results");
    expect(screen.queryByRole("button", { name: "Old create" })).toBeNull();
    const reset = screen.getByRole("button", { name: "Reset" });
    expect(form).toContainElement(reset);
    reset.focus();
    for (const name of ["Create", "Refresh", "Export", "Columns"]) {
      await user.tab();
      expect(within(toolbar).getByRole("button", { name })).toHaveFocus();
    }
    expect(container.querySelectorAll('[data-slot="easy-search-form-actions"]')).toHaveLength(1);
  });

  it("omits an empty filter row and an empty action group", () => {
    const { container } = renderWithI18n(
      <EasySearchTable {...defaultProps} columns={[]} searchFields={[]} views={["table"]}
        showExport={false} toolbarStart={<>{false}</>} toolbarEnd={[null, false]} />,
    );
    expect(container.querySelector('[data-slot="easy-search-form-root"]')).toBeNull();
    expect(screen.queryByRole("group", { name: "Table actions" })).toBeNull();
    expect(container.querySelector('[data-slot="easy-search-table-results"]')).toBeInTheDocument();
  });

  it("renders search before reset in the action group", () => {
    renderWithI18n(<EasySearchTable {...defaultProps} />);

    const actions = document.querySelector('[data-slot="easy-search-form-actions"]');
    const labels = Array.from(actions?.querySelectorAll("button") ?? []).map(
      (button) => button.textContent?.trim(),
    );
    const commandButtons = Array.from(
      actions?.querySelectorAll("button") ?? [],
    ).slice(0, 2);

    expect(labels.slice(0, 2)).toEqual(["Search", "Reset"]);
    expect(commandButtons.every((button) => button.querySelector("svg"))).toBe(true);
  });

  it.each([1, 2, 3])("allows %i filters to share a row with query actions without measuring the grid", (count) => {
    const fields: SearchFieldDef[] = Array.from({ length: count }, (_, index) => ({
      key: String(index), labelKey: "Field " + index, type: "input",
    }));
    const { container } = renderWithI18n(<EasySearchTable {...defaultProps} searchFields={fields} />);
    const row = container.querySelector('[data-slot="easy-search-form-root"]')!;
    const grid = row.querySelector('[data-slot="easy-search-form"]');
    expect(grid).toHaveClass("easy-search-form-table-grid");
    expect(row.querySelectorAll('[data-slot="easy-search-field"]')).toHaveLength(count);
    expect(grid?.lastElementChild).toBe(row.querySelector('[data-slot="easy-search-form-actions"]'));
    expect(row.querySelector('[data-slot="easy-search-table-tools"]')).toBeNull();
    expect(observeForm).not.toHaveBeenCalled();
  });

  it("collapses after five fields by default and preserves the action group on expansion", async () => {
    const user = userEvent.setup();
    const sixFields: SearchFieldDef[] = Array.from({ length: 6 }, (_, index) => ({
      key: `field${index + 1}`,
      labelKey: `Field ${index + 1}`,
      type: "input" as const,
    }));

    renderWithI18n(
      <EasySearchTable {...defaultProps} searchFields={sixFields} />,
    );

    expect(screen.queryByText("Field 6")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /expand/i }));
    expect(screen.getByText("Field 6")).toBeInTheDocument();
    expect(document.querySelectorAll('[data-slot="easy-search-form-actions"]')).toHaveLength(1);
  });

  it("reports hidden filters using the same submitted snapshot as pagination", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    renderWithI18n(<EasySearchTable {...defaultProps} total={30} searchMode="manual"
      searchFields={[...searchFields, { key: "region", labelKey: "Region", type: "input" }]}
      searchCollapseThreshold={1} searchThrottleMs={0} onSearch={onSearch} />);
    await user.click(screen.getByRole("button", { name: "Expand" }));
    await user.type(screen.getByRole("textbox", { name: "Region" }), "North");
    await user.click(screen.getByRole("button", { name: "Collapse" }));
    const expand = screen.getByRole("button", { name: "Expand" });
    expect(expand).toHaveAccessibleDescription("Unsubmitted hidden changes: 1");
    await user.click(screen.getByRole("button", { name: "Next page" }));
    expect(onSearch).toHaveBeenLastCalledWith({ page: 2, pageSize: 10 });
    await user.click(screen.getByRole("button", { name: "Search" }));
    expect(expand).toHaveAccessibleDescription("Hidden active filters: 1");
    await user.click(screen.getByRole("button", { name: "Next page" }));
    expect(onSearch).toHaveBeenLastCalledWith({ region: "North", page: 2, pageSize: 10 });
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(expand).not.toHaveAttribute("aria-describedby");
  });

  it("keeps focus and a single action group when filters and available width change", () => {
    const table = (width: number, count: number) => (
      <EasyI18nProvider locale="en-US">
        <div style={{ width }}>
          <EasySearchTable {...defaultProps} searchFields={Array.from({ length: count }, (_, index) => ({
            ...searchFields[0], key: String(index),
          }))} />
        </div>
      </EasyI18nProvider>
    );
    const { container, rerender } = render(table(1440, 3));
    const search = screen.getByRole("button", { name: "Search" });
    search.focus();
    for (const [width, count] of [[480, 1], [640, 2], [1024, 3], [320, 6]]) {
      rerender(table(width, count));
      expect(search).toHaveFocus();
      expect(container.querySelectorAll('[data-slot="easy-search-form-actions"]')).toHaveLength(1);
    }
  });

  it("limits field spans to available grid columns", () => {
    const { container } = render(<EasySearchTable {...defaultProps}
      searchFields={[{ key: "date", labelKey: "Date", type: "dateRange", colSpan: 3 }]} />);
    const field = container.querySelector('[data-slot="easy-search-field"]')!;
    expect(field).toHaveStyle({ "--easy-search-span-two": "2", "--easy-search-span-three": "3" });
    expect(field.parentElement).toHaveClass("easy-search-form-table-grid");
  });

  it("restores a saved query on mount and resets to the original field defaults", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    const table = (name: string) => (
      <EasyI18nProvider locale="en-US">
        <EasySearchTable {...defaultProps} searchFields={[{ ...searchFields[0], defaultValue: name }]}
          total={90} page={2} pageSize={20} onSearch={onSearch} searchThrottleMs={0} />
      </EasyI18nProvider>
    );
    const { rerender } = render(table("Alice"));
    rerender(table(""));
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("Alice");
    expect(onSearch).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Next page" }));
    expect(onSearch).toHaveBeenLastCalledWith({ name: "Alice", page: 3, pageSize: 20 });
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(onSearch).toHaveBeenLastCalledWith({ name: "", page: 1, pageSize: 20 });
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("");
  });

  it("initializes custom search fields with a controlled null value", () => {
    const renderValue = vi.fn(() => null);
    const customFields: SearchFieldDef[] = [
      {
        key: "minId",
        labelKey: "Minimum ID",
        type: "custom",
        render: renderValue,
      },
    ];

    render(<EasySearchTable {...defaultProps} searchFields={customFields} />);

    expect(renderValue).toHaveBeenCalledWith(null, expect.any(Function));
  });

  it("keeps date range fields shrinkable on narrow containers", () => {
    const dateFields: SearchFieldDef[] = [
      {
        key: "dateRange",
        labelKey: "Date",
        type: "dateRange",
        placeholder: "Pick date range",
      },
    ];

    renderWithI18n(
      <EasySearchTable
        {...defaultProps}
        searchFields={dateFields}
      />,
    );

    const dateTrigger = screen.getByRole("button", { name: "Date" });
    expect(dateTrigger).toHaveAccessibleDescription("Pick date range");
    expect(dateTrigger).toHaveClass("min-w-0", "max-w-full", "overflow-hidden");
  });

  it("keeps the configured pagination controls in reading order in a wrapping footer", () => {
    const { container } = renderWithI18n(<EasySearchTable {...defaultProps} />);
    const footer = container.querySelector<HTMLElement>('[data-slot="easy-search-table-pagination"]')!;
    const pager = within(footer);
    const controls = [
      pager.getByText("Total 3"),
      pager.getByRole("combobox", { name: "Rows per page" }),
      pager.getByText("Page 1 / 1"),
      pager.getByRole("spinbutton"),
      pager.getByRole("button", { name: "Previous page" }),
      pager.getByRole("button", { name: "Next page" }),
    ];
    expect(footer).toHaveClass("justify-start", "flex-wrap");
    controls.slice(1).forEach((control, index) => {
      expect(controls[index].compareDocumentPosition(control) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });
  });

  it("renders empty state when no data", () => {
    renderWithI18n(<EasySearchTable {...defaultProps} data={[]} total={0} />);

    const empty = document.querySelector('[data-slot="easy-search-table-empty"]');
    expect(empty).toBeInTheDocument();
    expect(empty).toHaveTextContent("No data");
    expect(empty).toHaveTextContent("No data matches the current search criteria.");
    expect(empty?.querySelector('[data-slot="empty-media"] svg')).toBeInTheDocument();
    expect(screen.queryByText("—")).not.toBeInTheDocument();
  });

  it("supports a custom empty content slot", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    const renderEmptyContent = vi.fn(({ view, reset }: EasySearchTableEmptyContext) => (
      <button type="button" onClick={reset}>Custom empty: {view}</button>
    ));

    render(
      <EasySearchTable
        {...defaultProps}
        data={[]}
        total={0}
        onSearch={onSearch}
        searchThrottleMs={0}
        renderEmptyContent={renderEmptyContent}
      />,
    );

    expect(screen.getByRole("button", { name: "Custom empty: table" })).toBeInTheDocument();
    expect(document.querySelector('[data-slot="empty"]')).not.toBeInTheDocument();
    expect(renderEmptyContent).toHaveBeenCalledWith(expect.objectContaining({
      view: "table",
      searchValues: {},
      reset: expect.any(Function),
    }));

    await user.type(screen.getByPlaceholderText("Search name"), "Alice");
    onSearch.mockClear();
    await user.click(screen.getByRole("button", { name: "Custom empty: table" }));
    expect(onSearch).toHaveBeenCalledWith({ page: 1, pageSize: 10 });
  });

  it.each(["Reset", "Search"])("returns to page one on explicit %s even if filters are unchanged", async (label) => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    renderWithI18n(
      <EasySearchTable {...defaultProps} total={35} page={3} searchMode="manual" onSearch={onSearch} />,
    );
    await user.click(screen.getByRole("button", { name: label }));
    expect(onSearch).toHaveBeenCalledWith({ page: 1, pageSize: 10 });
  });

  it("does not reset the page on an unchanged automatic field blur", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    renderWithI18n(<EasySearchTable {...defaultProps} total={35} page={3} onSearch={onSearch} />);
    await user.click(screen.getByPlaceholderText("Search name"));
    await user.tab();
    expect(onSearch).not.toHaveBeenCalled();
  });

  it("exports the submitted query and displayed row order while retaining manual drafts", async () => {
    const user = userEvent.setup();
    const renderExportContent = vi.fn(() => <div>CSV</div>);
    renderWithI18n(
      <EasySearchTable {...defaultProps} searchMode="manual" defaultSort={{ key: "name", order: "desc" }}
        searchThrottleMs={0} renderExportContent={renderExportContent} />,
    );
    const input = screen.getByPlaceholderText("Search name");
    await user.type(input, "Alice");
    await user.click(screen.getByRole("button", { name: "Search" }));
    await user.clear(input);
    await user.type(input, "Bob");
    await user.click(screen.getByRole("button", { name: "Export" }));
    expect(await screen.findByText("CSV")).toBeInTheDocument();
    expect(renderExportContent).toHaveBeenLastCalledWith(expect.objectContaining({
      data: [...mockData].reverse(), exportParams: { name: "Alice" }, searchValues: { name: "Bob" },
    }));
  });

  it("renders custom export content only when the export panel opens", async () => {
    const user = userEvent.setup();
    const renderExportContent = vi.fn((ctx: EasySearchTableExportContext<MockRecord>) => (
      <div data-testid="custom-export">
        <button type="button" onClick={ctx.close}>Close</button>
      </div>
    ));
    renderWithI18n(
      <EasySearchTable
        {...defaultProps}
        showExport
        renderExportContent={renderExportContent}
      />,
    );
    expect(renderExportContent).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Export" }));
    expect(await screen.findByTestId("custom-export")).toBeInTheDocument();
    expect(renderExportContent).toHaveBeenCalledWith(expect.objectContaining({ data: mockData }));
  });

  it("hides column when hidden is true", () => {
    const columnsWithHidden: ColumnDef<MockRecord>[] = [
      ...columns,
      { key: "secret", headerKey: "Secret", hidden: true },
    ];
    render(<EasySearchTable {...defaultProps} columns={columnsWithHidden} />);
    expect(screen.queryByText("Secret")).not.toBeInTheDocument();
  });
});
