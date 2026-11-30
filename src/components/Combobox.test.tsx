import { useState } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";
import { Combobox, type ComboboxOption } from "./Combobox";

const first = { id: 42, name: "중앙점" };
const second = { id: "42", name: "중앙점" };
const third = { id: "a b", name: "북부점" };

function Search({ options = [first, second], loading }: { options?: ComboboxOption[]; loading?: boolean }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<ComboboxOption>();
  return <>
    <label htmlFor="store-search">점포 검색</label>
    <Combobox id="store-search" value={query} onInputChange={(value) => {
      setQuery(value);
      setSelected(undefined);
    }} options={options} selectedId={selected?.id} onSelect={(option) => {
      setSelected(option);
      setQuery(option.name);
    }} loading={loading} />
    <p>확정: {selected ? `${typeof selected.id}/${selected.id}` : "없음"}</p>
    <button type="button">다음 제어</button>
  </>;
}

describe("Combobox", () => {
  it("accepts search text and selects by ID when options share a displayed name", async () => {
    const user = userEvent.setup();
    const { container } = render(<Search />);
    const search = screen.getByRole("combobox", { name: "점포 검색" });
    await user.type(search, "중앙");
    expect(search).toHaveValue("중앙");

    const list = screen.getByRole("listbox");
    const [firstOption, secondOption] = within(list).getAllByRole("option", { name: "중앙점" });
    expect(firstOption.id).not.toBe(secondOption.id);
    await user.keyboard("{ArrowDown}{ArrowUp}");
    expect(search).toHaveAttribute("aria-activedescendant", secondOption.id);
    expect(await axe(container)).toHaveNoViolations();
    await user.keyboard("{Enter}");
    expect(search).toHaveValue("중앙점");
    expect(screen.getByText("확정: string/42")).toBeInTheDocument();
    expect(search).toHaveFocus();
    expect(search).toHaveAttribute("aria-expanded", "false");
  });

  it("uses stable IDs per option and unique listboxes per instance during asynchronous option changes", async () => {
    const user = userEvent.setup();
    const renderPair = (options: ComboboxOption[]) => <>
      <section aria-label="첫째"><Search options={options} /></section>
      <Combobox aria-label="두 번째 점포 검색" options={[first, second]} value="" onInputChange={() => undefined} onSelect={() => undefined} />
    </>;
    const { rerender } = render(renderPair([first, second, third]));
    const search = screen.getByRole("combobox", { name: "점포 검색" });
    const other = screen.getByRole("combobox", { name: "두 번째 점포 검색" });
    await user.click(search);
    await user.keyboard("{ArrowDown}{ArrowDown}");
    const activeId = search.getAttribute("aria-activedescendant");
    const listId = search.getAttribute("aria-controls");
    expect(document.getElementById(activeId ?? "")).toHaveTextContent("중앙점");
    rerender(renderPair([third, second, first]));
    expect(search).toHaveAttribute("aria-activedescendant", activeId);
    rerender(renderPair([third]));
    expect(search).not.toHaveAttribute("aria-activedescendant");
    await user.click(other);
    await user.keyboard("{ArrowDown}{ArrowDown}");
    const otherList = screen.getByRole("listbox");
    const [, otherActive] = within(otherList).getAllByRole("option", { name: "중앙점" });
    expect(other).toHaveAttribute("aria-controls", otherList.id);
    expect(otherList.id).not.toBe(listId);
    expect(other).toHaveAttribute("aria-activedescendant", otherActive.id);
    expect(otherActive.id).not.toBe(activeId);
  });

  it("announces loading and empty results and will not commit stale loading options", async () => {
    const user = userEvent.setup();
    const { container, rerender } = render(<Search loading />);
    const search = screen.getByRole("combobox", { name: "점포 검색" });
    await user.click(search);
    expect(screen.getByRole("status")).toHaveTextContent("검색 중");
    expect(screen.getByRole("listbox")).toHaveAttribute("aria-busy", "true");
    await user.keyboard("{ArrowDown}{Enter}");
    expect(screen.getByText("확정: 없음")).toBeInTheDocument();
    expect(search).not.toHaveAttribute("aria-activedescendant");
    rerender(<Search options={[]} />);
    expect(screen.getByRole("status")).toHaveTextContent("검색 결과가 없습니다");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(search).toHaveAttribute("aria-expanded", "false");
    expect(search).not.toHaveAttribute("aria-controls");
    expect(await axe(container)).toHaveNoViolations();
  });

  it("closes on Escape, Tab, or outside click without choosing a highlighted result", async () => {
    const user = userEvent.setup();
    render(<Search />);
    const search = screen.getByRole("combobox", { name: "점포 검색" });
    const outside = screen.getByRole("button", { name: "다음 제어" });
    await user.click(search);
    await user.keyboard("{ArrowDown}{Escape}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(search).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    await user.tab();
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(outside).toHaveFocus();
    await user.click(search);
    await user.keyboard("{ArrowDown}");
    await user.click(outside);
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(outside).toHaveFocus();
    expect(screen.getByText("확정: 없음")).toBeInTheDocument();
  });

  it("does not select an option when Enter finalizes Hangul composition", async () => {
    const user = userEvent.setup();
    render(<Search />);
    const search = screen.getByRole("combobox", { name: "점포 검색" });
    await user.click(search);
    await user.keyboard("{ArrowDown}");
    fireEvent.compositionStart(search);
    fireEvent.keyDown(search, { key: "Enter" });
    expect(screen.getByText("확정: 없음")).toBeInTheDocument();
    fireEvent.compositionEnd(search);
    fireEvent.keyDown(search, { key: "Enter", isComposing: true });
    expect(screen.getByText("확정: 없음")).toBeInTheDocument();
    fireEvent.keyDown(search, { key: "Enter", keyCode: 229 });
    expect(screen.getByText("확정: 없음")).toBeInTheDocument();
    await user.keyboard("{Enter}");
    expect(screen.getByText("확정: number/42")).toBeInTheDocument();
  });

  it("selects a pointed option and preserves the input focus", async () => {
    const user = userEvent.setup();
    render(<Search options={[third]} />);
    const search = screen.getByRole("combobox", { name: "점포 검색" });
    await user.click(search);
    await user.click(screen.getByRole("option", { name: "북부점" }));
    expect(search).toHaveValue("북부점");
    expect(search).toHaveFocus();
    await user.click(search);
    expect(screen.getByRole("option", { name: "북부점", selected: true })).toBeInTheDocument();
  });

  it("keeps keyboard focus when the popup opens under a stationary pointer", async () => {
    const user = userEvent.setup();
    render(<Search />);
    const search = screen.getByRole("combobox", { name: "점포 검색" });
    await user.click(search);
    const [firstOption, secondOption] = screen.getAllByRole("option");
    await user.keyboard("{ArrowDown}{ArrowDown}");

    fireEvent.mouseOver(firstOption);
    expect(search).toHaveAttribute("aria-activedescendant", secondOption.id);
    fireEvent.mouseMove(firstOption);
    expect(search).toHaveAttribute("aria-activedescendant", firstOption.id);
  });
});
