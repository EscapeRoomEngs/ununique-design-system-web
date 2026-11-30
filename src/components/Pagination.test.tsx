import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Pagination from "./Pagination";

describe("Pagination", () => {
  it("disables navigation at boundaries and emits only a valid next page", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<Pagination currentPageIndex={0} totalPageCnt={2} onPageChange={onPageChange} />);

    expect(screen.getByRole("button", { name: "이전 페이지" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "다음 페이지" }));

    expect(onPageChange).toHaveBeenCalledWith(1);
  });

  it("keeps the legacy page input dimensions and padding", () => {
    render(<Pagination currentPageIndex={0} totalPageCnt={2} />);

    expect(screen.getByRole("textbox", { name: "현재 페이지" })).toHaveClass("h-10", "w-[68px]", "px-2.5", "py-2", "text-center");
  });

  it("labels page navigation", () => {
    render(<Pagination currentPageIndex={0} totalPageCnt={5} />);

    expect(screen.getByRole("navigation", { name: "페이지 탐색" })).toBeInTheDocument();
  });

  it("removes native background and appearance from arrow buttons", () => {
    render(<Pagination currentPageIndex={0} totalPageCnt={5} />);

    for (const button of [screen.getByRole("button", { name: "이전 페이지" }), screen.getByRole("button", { name: "다음 페이지" })]) {
      expect(button).toHaveClass("appearance-none", "border-0", "bg-transparent", "p-0");
    }
  });

  it("commits a typed page when the page input loses focus", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<Pagination currentPageIndex={0} totalPageCnt={5} onPageChange={onPageChange} />);

    const input = screen.getByRole("textbox", { name: "현재 페이지" });
    await user.clear(input);
    await user.type(input, "3");
    await user.tab();

    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it("clamps a blurred page input to the last zero-based page", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<Pagination currentPageIndex={0} totalPageCnt={5} onPageChange={onPageChange} />);

    const input = screen.getByRole("textbox", { name: "현재 페이지" });
    await user.clear(input);
    await user.type(input, "8");
    await user.tab();

    expect(onPageChange).toHaveBeenCalledWith(4);
  });

  it.each([
    { name: "다음 페이지", target: 2 },
    { name: "이전 페이지", target: 0 },
  ])("uses the committed page when $name is pressed with an unfinished draft", async ({ name, target }) => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<Pagination currentPageIndex={1} totalPageCnt={5} onPageChange={onPageChange} />);

    const input = screen.getByRole("textbox", { name: "현재 페이지" });
    await user.clear(input);
    await user.type(input, "4");
    await user.click(screen.getByRole("button", { name }));

    expect(onPageChange.mock.calls).toEqual([[target]]);
    expect(input).toHaveValue("2");
  });

  it("commits Enter once even when focus leaves before the controlled page updates", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<Pagination currentPageIndex={1} totalPageCnt={5} onPageChange={onPageChange} />);

    const input = screen.getByRole("textbox", { name: "현재 페이지" });
    await user.clear(input);
    await user.type(input, "4{Enter}");
    await user.tab();

    expect(onPageChange.mock.calls).toEqual([[3]]);
  });

  it.each([
    { interaction: "Enter", target: 3 },
    { interaction: "다음 페이지", target: 2 },
  ])("does not commit again when $interaction immediately moves focus through the consumer", async ({ interaction, target }) => {
    const user = userEvent.setup();
    const onPageChange = vi.fn(() => screen.getByRole("heading", { name: "조회 결과" }).focus());
    render(<>
      <h2 tabIndex={-1}>조회 결과</h2>
      <Pagination currentPageIndex={1} totalPageCnt={5} onPageChange={onPageChange} />
    </>);

    const input = screen.getByRole("textbox", { name: "현재 페이지" });
    await user.clear(input);
    await user.type(input, "4");
    if (interaction === "Enter") await user.keyboard("{Enter}");
    else await user.click(screen.getByRole("button", { name: interaction }));

    expect(onPageChange.mock.calls).toEqual([[target]]);
    expect(screen.getByRole("heading", { name: "조회 결과" })).toHaveFocus();
  });

  it("resets a draft when the page count shrinks and uses the new last page", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    const { rerender } = render(<Pagination currentPageIndex={3} totalPageCnt={6} onPageChange={onPageChange} />);
    const input = screen.getByRole("textbox", { name: "현재 페이지" });
    await user.clear(input);
    await user.type(input, "6");

    rerender(<Pagination currentPageIndex={3} totalPageCnt={2} onPageChange={onPageChange} />);
    expect(input).toHaveValue("2");
    expect(screen.getByRole("button", { name: "다음 페이지" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "이전 페이지" }));
    expect(onPageChange.mock.calls).toEqual([[0]]);
  });

  it.each([{ pages: 0, input: "0" }, { pages: 1, input: "1" }])("disables navigation with $pages pages", ({ pages, input }) => {
    render(<Pagination currentPageIndex={3} totalPageCnt={pages} aria-label="검색 결과 페이지" />);

    expect(screen.getByRole("navigation", { name: "검색 결과 페이지" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "이전 페이지" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "다음 페이지" })).toBeDisabled();
    expect(screen.getByRole("textbox", { name: "현재 페이지" })).toHaveValue(input);
    expect(screen.getByRole("textbox", { name: "현재 페이지" })).toHaveAttribute("inputmode", "numeric");
  });
});
