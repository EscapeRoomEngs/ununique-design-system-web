import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ListToolbar } from "./ListToolbar";

describe("ListToolbar", () => {
  it("preserves the supplied heading, result count, and keyboard order of controls", async () => {
    const user = userEvent.setup();
    render(
      <ListToolbar
        title={<h2>접수 목록</h2>}
        resultCount={<span role="status">12건</span>}
        filters={<input aria-label="접수 검색" />}
        actions={<button type="button">내보내기</button>}
      />,
    );

    expect(screen.getByRole("heading", { level: 2, name: "접수 목록" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("12건");
    await user.tab();
    expect(screen.getByRole("textbox", { name: "접수 검색" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "내보내기" })).toHaveFocus();
  });
});
