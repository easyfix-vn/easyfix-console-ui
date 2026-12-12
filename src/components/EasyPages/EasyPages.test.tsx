import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { EasyI18nProvider } from "@/i18n";
import { FormActions } from "../ui/form";
import { Field, FieldLabel, FieldControl, FieldDescription } from "../ui/field";
import type { EasySearchTableProps } from "@/components/EasySearchTable/EasySearchTable";
import type { EasyTabItem } from "@/components/EasyTabContainer/EasyTabContainer";
import { EasyDetailPage, EasyPageSection, EasySearchTablePage, EasyTabPage } from "./index";

const items: EasyTabItem[] = [
  { value: "disabled", label: "Unavailable", content: "Unavailable content", disabled: true },
  { value: "overview", label: "Overview", content: "Overview content" },
  { value: "activity", label: "Activity", content: "Activity content" },
];

describe("EasyTabPage", () => {
  it("defaults to the first enabled tab and supports keyboard navigation", async () => {
    const user = userEvent.setup();
    render(<EasyTabPage title="Workspace" items={items} />);

    expect(screen.getByRole("heading", { level: 1, name: "Workspace" })).toHaveClass("sr-only");
    expect(screen.getByRole("tablist", { name: "Workspace" })).toBeInTheDocument();
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Overview content");
    await user.tab();
    expect(screen.getByRole("tab", { name: "Overview" })).toHaveFocus();
    await user.keyboard("{ArrowRight}{Enter}");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Activity content");
  });

  it("places shared actions beside the tablist and leaves panel actions with their content", async () => {
    const user = userEvent.setup();
    const { container } = render(<EasyTabPage title="Workspace" actions={<button>Create order</button>}
      items={[...items, { value: "settings", label: "Settings", content: <button>Save settings</button> }]} />);
    const list = screen.getByRole("tablist", { name: "Workspace" });
    const create = screen.getByRole("button", { name: "Create order" });
    expect(container.querySelector('[data-slot="easy-page-header"]')).toBeNull();
    expect(list).not.toContainElement(create);
    expect(list.closest('[data-slot="easy-tabs-navigation"]')).toContainElement(create);
    await user.click(screen.getByRole("tab", { name: "Settings" }));
    expect(within(screen.getByRole("tabpanel")).getByRole("button", { name: "Save settings" })).toBeVisible();
  });

  it("preserves controlled tab state and forwards value changes", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    function ControlledPage() {
      const [value, setValue] = useState("activity");
      return (
        <EasyTabPage
          title="Workspace"
          items={items}
          tabsProps={{
            value,
            onValueChange: (nextValue, details) => {
              onValueChange(nextValue, details);
              setValue(String(nextValue));
            },
          }}
        />
      );
    }
    render(<ControlledPage />);

    expect(screen.getByRole("tabpanel")).toHaveTextContent("Activity content");
    await user.click(screen.getByRole("tab", { name: "Overview" }));
    expect(onValueChange).toHaveBeenCalledWith("overview", expect.any(Object));
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Overview content");
    await user.click(screen.getByRole("tab", { name: "Unavailable" }));
    expect(onValueChange).toHaveBeenCalledTimes(1);
  });
});

type RecordItem = { id: string; name: string };

function tableProps(onSearch = vi.fn()): EasySearchTableProps<RecordItem> {
  return {
    columns: [{ key: "name", headerKey: "Name" }],
    searchFields: [{ key: "name", labelKey: "Name", type: "input", placeholder: "Search name" }],
    searchMode: "manual",
    searchThrottleMs: 0,
    data: [{ id: "1", name: "Alice" }],
    total: 1,
    page: 1,
    pageSize: 10,
    showExport: false,
    onSearch,
  };
}

describe("EasySearchTablePage", () => {
  it("keeps filters, scrollable results and pagination inside a single panel below the summary", () => {
    const page = (loading: boolean) => (
      <EasySearchTablePage title="Members" summary="Member count" tableProps={{ ...tableProps(), loading }} />
    );
    const { container, rerender } = render(page(false));
    const panel = container.querySelector('[data-slot="easy-search-table"]')!;
    expect(screen.getByText("Member count").nextElementSibling).toBe(panel);
    expect(panel.closest('[data-slot="card"]')).toBeNull();
    expect(Array.from(panel.children, (child) => child.getAttribute("data-slot"))).toEqual([
      "easy-search-form-root", "easy-search-table-toolbar", "easy-search-table-results", "easy-search-table-pagination",
    ]);
    const results = panel.querySelector('[data-slot="easy-search-table-results"]')!;
    expect(results).toHaveAttribute("aria-busy", "false");
    const viewport = screen.getByRole("table").closest('[data-slot="scroll-area-viewport"]');
    expect(viewport).toHaveStyle({ overflowX: "auto", overflowY: "hidden" });
    expect(results.querySelectorAll('[data-slot="scroll-area-viewport"]')).toHaveLength(1);
    rerender(page(true));
    expect(results).toHaveAttribute("aria-busy", "true");
    expect(results.querySelectorAll('[data-slot="scroll-area-viewport"]')).toHaveLength(1);
  });

  it("names embedded pages and shows explicitly supplied context without a duplicate title row", () => {
    const page = (showTitle?: boolean) => <EasySearchTablePage title="Members" description="Store members"
      breadcrumb={<nav aria-label="Breadcrumb">Store</nav>} status="Active" showTitle={showTitle}
      tableProps={tableProps()} />;
    const { rerender } = render(page());
    const region = screen.getByRole("region", { name: "Members" });
    expect(within(region).getByRole("heading", { name: "Members" })).toHaveClass("sr-only");
    expect(within(region).getByText("Store members")).toBeVisible();
    expect(within(region).getByRole("navigation", { name: "Breadcrumb" })).toBeVisible();
    expect(within(region).getByText("Active")).toBeVisible();
    rerender(page(true));
    expect(screen.getByRole("heading", { name: "Members" })).not.toHaveClass("sr-only");
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });

  it("combines former page actions and legacy table actions once in the start slot", () => {
    const { container } = render(<EasySearchTablePage title="Members" actions={<button>Create</button>}
      tableProps={{ ...tableProps(), toolbarActions: <button>Batch edit</button>, toolbarEnd: <button>Refresh</button> }} />);
    const toolbar = container.querySelector('[data-slot="easy-search-table-toolbar"]')!;
    const start = toolbar.querySelector('[data-slot="easy-search-table-actions"]')!;
    expect(start.textContent).toBe("CreateBatch edit");
    expect(screen.getAllByRole("button", { name: "Create" })).toHaveLength(1);
    expect(toolbar.querySelector('[data-slot="easy-search-table-tools"]')).toContainElement(screen.getByRole("button", { name: "Refresh" }));
  });

  it("forwards search and reset without owning table state", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    render(
      <EasyI18nProvider locale="en-US">
        <EasySearchTablePage title="Members" tableProps={tableProps(onSearch)} />
      </EasyI18nProvider>,
    );

    expect(screen.getByRole("cell", { name: "Alice" })).toBeInTheDocument();
    await user.type(screen.getByPlaceholderText("Search name"), "Alice");
    expect(onSearch).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Search" }));
    expect(onSearch).toHaveBeenLastCalledWith({ page: 1, pageSize: 10, name: "Alice" });
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(onSearch).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1, pageSize: 10 }));
    expect(screen.getByPlaceholderText("Search name")).toHaveValue("");
  });

  it("preserves custom empty content and page actions", async () => {
    const user = userEvent.setup();
    const onCreate = vi.fn();
    render(
      <EasySearchTablePage
        title="Members"
        actions={<button onClick={onCreate}>Create member</button>}
        summary={<p>No members yet</p>}
        tableProps={{
          ...tableProps(),
          data: [],
          total: 0,
          renderEmptyContent: () => <p>Invite your first member</p>,
        }}
      />,
    );

    expect(screen.getByText("Invite your first member")).toBeInTheDocument();
    expect(screen.getByText("No members yet")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Create member" }));
    expect(onCreate).toHaveBeenCalledOnce();
  });
});

describe("EasyDetailPage", () => {
  it("puts the return link with the record title and preserves plain headers without back", () => {
    const { rerender } = render(<EasyDetailPage title="Record" back={<a href="/list">Return</a>} description="Helper"
      breadcrumb={<nav>Location</nav>} actions={<button>Edit</button>} status="Open">Body</EasyDetailPage>);
    const link = screen.getByRole("link", { name: "Return" });
    const heading = screen.getByRole("heading", { name: "Record" });
    expect(link.closest('[data-slot="easy-page-back"]')?.parentElement).toContainElement(heading);
    expect(screen.getByRole("button", { name: "Edit" }).closest('[data-slot="easy-page-actions"]')).toBeInTheDocument();
    expect(screen.queryByText("Helper")).toBeNull();
    expect(screen.queryByRole("navigation")).toBeNull();
    rerender(<EasyDetailPage title="Record" description="Helper" breadcrumb={<nav>Location</nav>}>Body</EasyDetailPage>);
    expect(screen.getByText("Helper")).toBeVisible();
    expect(screen.getByRole("navigation")).toHaveTextContent("Location");
  });

  it("keeps field help, native validation and actions with the active tab form", async () => {
    const user = userEvent.setup();
    const submit = vi.fn();
    render(<EasyTabPage title="Preferences" items={[
      { value: "account", label: "Account", content: <form onSubmit={event => { event.preventDefault(); submit(); }}>
        <Field><FieldLabel>Handle</FieldLabel><FieldControl required /><FieldDescription>Public handle</FieldDescription></Field>
        <FormActions><button type="submit">Save account</button></FormActions>
      </form> },
      { value: "other", label: "Other", content: "Other settings" },
    ]} />);
    const input = screen.getByRole("textbox", { name: "Handle" });
    expect(input).toHaveAccessibleDescription("Public handle");
    await user.click(screen.getByRole("button", { name: "Save account" }));
    expect(submit).not.toHaveBeenCalled();
    await user.type(input, "Ada{Enter}");
    expect(submit).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole("tab", { name: "Other" }));
    expect(screen.queryByRole("button", { name: "Save account" })).toBeNull();
  });
  it("provides a named section and complementary content without duplicate page titles", () => {
    render(
      <EasyDetailPage
        title="Order details"
        status={<span>In progress</span>}
        summary={<p>Order EF-2026</p>}
        aside={<EasyPageSection title="Customer">Customer information</EasyPageSection>}
        footer={<button>Save changes</button>}
      >
        <EasyPageSection title="Service information" description="Requested repair details">
          Screen replacement
        </EasyPageSection>
      </EasyDetailPage>,
    );

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("region", { name: "Service information" })).toHaveTextContent("Screen replacement");
    expect(screen.getByRole("complementary")).toHaveTextContent("Customer information");
    expect(screen.getByRole("heading", { level: 2, name: "Customer" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save changes" })).toBeInTheDocument();
  });
});
