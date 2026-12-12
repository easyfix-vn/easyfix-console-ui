import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { EasyI18nProvider } from "@/i18n";
import { EasySearchTable, type ColumnDef } from "./EasySearchTable";

type MockRecord = { id: string; status: string };
const columns: ColumnDef<MockRecord>[] = [
  { key: "id", headerKey: "ID" },
  { key: "status", headerKey: "Status" },
];
const defaultProps = {
  searchFields: [],
  data: [{ id: "A", status: "ready" }],
  total: 1,
  page: 1,
  pageSize: 10,
  onSearch: vi.fn(),
};

describe("EasySearchTable column settings", () => {
  it("keeps user-hidden columns across fresh column definitions and applies defaults to new columns", async () => {
    const user = userEvent.setup();
    const table = (defs: ColumnDef<MockRecord>[]) => (
      <EasyI18nProvider locale="en-US">
        <EasySearchTable {...defaultProps} columns={defs} />
      </EasyI18nProvider>
    );
    const { rerender } = render(table(columns));
    await user.click(screen.getByRole("button", { name: "Columns" }));
    expect(await screen.findByRole("button", { name: "Move Status column" })).toHaveAttribute("tabindex", "0");
    await user.click(await screen.findByRole("checkbox", { name: "Status" }));
    await user.click(screen.getByRole("button", { name: "Columns" }));
    expect(screen.queryByRole("columnheader", { name: "Status" })).toBeNull();

    rerender(table(columns.map((column) => ({ ...column }))));
    expect(screen.queryByRole("columnheader", { name: "Status" })).toBeNull();
    rerender(table([
      ...columns,
      { key: "email", headerKey: "Email" },
      { key: "phone", headerKey: "Phone", defaultVisible: false },
    ]));
    expect(screen.getByRole("columnheader", { name: "Email" })).toBeInTheDocument();
    expect(screen.queryByRole("columnheader", { name: "Phone" })).toBeNull();
    expect(screen.queryByRole("columnheader", { name: "Status" })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Columns" }));
    await user.click(await screen.findByRole("button", { name: "Reset" }));
    expect(screen.getByRole("columnheader", { name: "Status" })).toBeInTheDocument();
    expect(screen.queryByRole("columnheader", { name: "Phone" })).toBeNull();
  });
});
