import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { Status } from "./Status.js";

describe("Status", () => {
  it("keeps a polite live region mounted while a normal result changes", () => {
    const { rerender } = render(<Status tone="success" />);
    const region = screen.getByRole("status");
    expect(region).toBeEmptyDOMElement();

    rerender(<Status tone="success">등록했습니다.</Status>);

    expect(screen.getByRole("status")).toBe(region);
    expect(region).toHaveTextContent("완료");
    expect(region).toHaveTextContent("등록했습니다.");
  });

  it("announces errors and keeps the recovery action outside the announcement", async () => {
    const retry = vi.fn();
    const user = userEvent.setup();
    const { container } = render(
      <Status tone="error" action={<button type="button" onClick={retry}>다시 시도</button>}>
        저장하지 못했습니다.
      </Status>,
    );

    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("오류");
    expect(alert).toHaveTextContent("저장하지 못했습니다.");
    expect(within(alert).queryByRole("button")).not.toBeInTheDocument();

    await user.tab();
    expect(screen.getByRole("button", { name: "다시 시도" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(retry).toHaveBeenCalledOnce();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("renders informational text without a live region when announcements are off", () => {
    render(<Status announce={false}>보관된 기록입니다.</Status>);

    expect(screen.getByText("안내")).toBeInTheDocument();
    expect(screen.getByText("보관된 기록입니다.")).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
