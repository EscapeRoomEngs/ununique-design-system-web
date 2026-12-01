import { useState } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe, toHaveNoViolations } from "jest-axe";
import { describe, expect, it } from "vitest";
import { Table, TableHeaderCell, type TableSortDirection } from "./Table";

expect.extend(toHaveNoViolations);

function SortableTable() {
  const [direction, setDirection] = useState<TableSortDirection>();

  return (
    <Table caption="처리 대기 접수">
      <thead>
        <tr>
          <TableHeaderCell>접수 번호</TableHeaderCell>
          <TableHeaderCell sort={{
            direction,
            onSort: () => setDirection(direction === "ascending" ? "descending" : "ascending"),
          }}>
            상태
          </TableHeaderCell>
        </tr>
      </thead>
      <tbody>
        <tr><td>REQ-101</td><td>접수</td></tr>
      </tbody>
    </Table>
  );
}

describe("Table", () => {
  it("links the native caption to a named region that receives keyboard focus", async () => {
    const user = userEvent.setup();
    const { container } = render(<SortableTable />);
    const region = screen.getByRole("region", { name: "처리 대기 접수" });
    const table = within(region).getByRole("table", { name: "처리 대기 접수" });

    expect(table.tagName).toBe("TABLE");
    expect(within(table).getByText("처리 대기 접수").tagName).toBe("CAPTION");
    expect(within(table).getByRole("columnheader", { name: "접수 번호" })).toHaveAttribute("scope", "col");
    await user.tab();
    expect(region).toHaveFocus();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("uses a native sort button and reflects the caller's sort direction on the header", async () => {
    const user = userEvent.setup();
    render(<SortableTable />);
    const header = screen.getByRole("columnheader", { name: "상태" });
    const sortButton = within(header).getByRole("button", { name: "상태" });

    expect(header).not.toHaveAttribute("aria-sort");
    await user.tab();
    await user.tab();
    expect(sortButton).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(header).toHaveAttribute("aria-sort", "ascending");
    expect(sortButton).toHaveFocus();
    await user.keyboard(" ");
    expect(header).toHaveAttribute("aria-sort", "descending");
    expect(screen.getByRole("columnheader", { name: "접수 번호" })).not.toHaveAttribute("aria-sort");
  });

  it("scrolls an overflowing table with the keyboard while keeping arrow keys in child controls", async () => {
    const user = userEvent.setup();
    render(<SortableTable />);
    const region = screen.getByRole("region", { name: "처리 대기 접수" });
    Object.defineProperties(region, {
      clientWidth: { value: 320 },
      scrollWidth: { value: 620 },
    });

    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(region.scrollLeft).toBeGreaterThan(0);
    await user.keyboard("{ArrowLeft}");
    expect(region.scrollLeft).toBe(0);

    await user.tab();
    expect(screen.getByRole("button", { name: "상태" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(region.scrollLeft).toBe(0);
  });
});
