import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Dialog } from "./Dialog";
import { Dropdown } from "./Input";

function ControlledDialog() {
  const [open, setOpen] = useState(false);

  return <>
    <button onClick={() => setOpen(true)}>열기</button>
    <Dialog open={open} title="확인" messages="내용" onClose={() => setOpen(false)} btns={[{ text: "취소" }, { text: "확인" }]} />
  </>;
}

describe("Dialog", () => {
  it("renders a semantic dialog with static backdrop classes", () => {
    render(<Dialog title="제목" messages="내용" btns={[{ text: "닫기" }]} />);
    expect(screen.getByRole("dialog")).toHaveClass("fixed", "inset-0");
  });

  it("forwards button actions", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Dialog title="확인" messages="내용" btns={[{ text: "닫기", onClick }]} />);

    await user.click(screen.getByRole("button", { name: "닫기" }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("requests close on Escape", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<><button>열기</button><Dialog title="확인" messages="내용" onClose={onClose} btns={[{ text: "닫기" }]} /></>);

    await user.click(screen.getByRole("button", { name: "닫기" }));
    await user.keyboard("{Escape}");

    expect(onClose).toHaveBeenCalledOnce();
  });

  it("focuses a fallback and requests controlled close without unmounting when no actions exist", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<Dialog open title="확인" messages="내용" onClose={onClose} btns={[]} />);
    const dialog = screen.getByRole("dialog", { name: "확인" });

    expect(dialog.querySelector("section")).toHaveFocus();
    await user.keyboard("{Escape}");

    expect(onClose).toHaveBeenCalledOnce();
    expect(dialog).toBeInTheDocument();
  });

  it("labels and describes the dialog with stable content ids and focuses the first enabled button", () => {
    render(<Dialog title="확인" messages="첫 줄\n둘째 줄" btns={[{ text: "사용 불가", disabled: true }, { text: "계속" }]} />);
    const dialog = screen.getByRole("dialog", { name: "확인" });
    const title = document.getElementById(dialog.getAttribute("aria-labelledby") ?? "");
    const messages = document.getElementById(dialog.getAttribute("aria-describedby") ?? "");

    expect(title).toHaveTextContent("확인");
    expect(title).toHaveClass("m-0");
    expect(messages).toHaveTextContent("첫 줄둘째 줄");
    expect(messages?.firstElementChild).toHaveClass("m-0");
    expect(screen.getByRole("button", { name: "계속" })).toHaveFocus();
  });

  it("does not render while closed and restores focus after a controlled close", async () => {
    const user = userEvent.setup();
    render(<ControlledDialog />);
    const opener = screen.getByRole("button", { name: "열기" });

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await user.click(opener);
    expect(screen.getByRole("button", { name: "취소" })).toHaveFocus();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });

  it("cycles Tab and Shift+Tab among dialog controls", async () => {
    const user = userEvent.setup();
    render(<Dialog title="확인" messages="내용" btns={[{ text: "취소" }, { text: "확인" }]} />);
    const first = screen.getByRole("button", { name: "취소" });
    const last = screen.getByRole("button", { name: "확인" });

    expect(first).toHaveFocus();
    await user.keyboard("{Shift>}{Tab}{/Shift}");
    expect(last).toHaveFocus();
    await user.tab();
    expect(first).toHaveFocus();
  });

  it("lets a nested dropdown handle Escape before requesting dialog close", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<Dialog title="확인" onClose={onClose} btns={[{ text: "닫기" }]}>
      <Dropdown aria-label="상태" optionList={[{ id: "new", name: "신규" }]} />
    </Dialog>);

    const dropdown = screen.getByRole("combobox", { name: "상태" });
    await user.click(dropdown);
    expect(screen.getByRole("listbox")).toBeVisible();
    await user.keyboard("{Escape}");

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(dropdown).toHaveFocus();
    expect(onClose).not.toHaveBeenCalled();
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("keeps reverse Tab inside the dialog when structured fields are hidden or outside the tab order", async () => {
    const user = userEvent.setup();
    render(<>
      <button>외부 버튼</button>
      <Dialog title="확인" btns={[{ text: "닫기" }]}>
        <div hidden><input aria-label="숨긴 입력" /></div>
        <div style={{ display: "none" }}><input aria-label="표시하지 않는 입력" /></div>
        <input aria-label="탭에서 제외한 입력" tabIndex={-2} />
        <input aria-label="표시 입력" />
      </Dialog>
    </>);

    await user.tab();
    expect(screen.getByRole("textbox", { name: "표시 입력" })).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole("button", { name: "닫기" })).toHaveFocus();
  });

  it("keeps the current focus when structured content arrives after opening", async () => {
    const user = userEvent.setup();
    const props = { title: "확인", btns: [{ text: "취소" }, { text: "저장" }] };
    const { rerender } = render(<Dialog {...props}>{false}</Dialog>);

    expect(screen.getByRole("button", { name: "취소" })).toHaveFocus();
    const save = screen.getByRole("button", { name: "저장" });
    await user.click(save);
    rerender(<Dialog {...props}><dl><dt>상태</dt><dd>처리 중</dd></dl></Dialog>);
    expect(save).toHaveFocus();
  });

  it("wraps reverse Tab from the checked radio in the first group", async () => {
    const user = userEvent.setup();
    render(<>
      <button>외부 버튼</button>
      <Dialog title="확인" btns={[{ text: "닫기" }]}>
        <label><input type="radio" name="status" />신규</label>
        <label><input type="radio" name="status" defaultChecked />처리 중</label>
      </Dialog>
    </>);

    await user.tab();
    expect(screen.getByRole("radio", { name: "처리 중" })).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole("button", { name: "닫기" })).toHaveFocus();
  });

  it("wraps forward Tab from a closed details summary without focusing its hidden fields", async () => {
    const user = userEvent.setup();
    render(<>
      <Dialog title="확인" btns={[]}>
        <input aria-label="표시 입력" />
        <details><summary>상세</summary><input aria-label="상세 입력" /></details>
      </Dialog>
      <button>외부 버튼</button>
    </>);

    screen.getByText("상세").focus();
    await user.tab();
    expect(screen.getByRole("textbox", { name: "표시 입력" })).toHaveFocus();
  });

  it("requests close only for allowed overlay clicks", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const { rerender } = render(<Dialog title="확인" messages="내용" onClose={onClose} btns={[{ text: "닫기" }]} />);

    await user.click(screen.getByRole("dialog"));
    expect(onClose).toHaveBeenCalledOnce();

    onClose.mockClear();
    rerender(<Dialog title="확인" messages="내용" onClose={onClose} closeOnOverlayClick={false} btns={[{ text: "닫기" }]} />);
    screen.getByRole("button", { name: "닫기" }).focus();
    await user.click(screen.getByRole("dialog"));
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "닫기" })).toHaveFocus();

    await user.click(screen.getByRole("button", { name: "닫기" }));
    expect(onClose).not.toHaveBeenCalled();
  });

  it("allows the panel to shrink to the available width and scroll within the viewport", () => {
    render(<Dialog title="제목" messages="내용" btns={[{ text: "닫기" }]} />);

    expect(screen.getByRole("dialog").querySelector("section")).toHaveClass("w-full", "max-w-[400px]", "max-h-full", "overflow-y-auto");
  });

  it("renders structured content when no plain-text description is supplied", () => {
    render(<Dialog title="제목" btns={[{ text: "닫기" }]}>
      <dl><dt>상태</dt><dd>처리 중</dd></dl>
    </Dialog>);

    const dialog = screen.getByRole("dialog", { name: "제목" });
    expect(dialog).not.toHaveAttribute("aria-describedby");
    expect(screen.getByRole("definition")).toHaveTextContent("처리 중");
  });
});
