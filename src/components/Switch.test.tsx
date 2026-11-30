import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { Switch } from "./Switch";

describe("Switch", () => {
  it("keeps the same accessible name when Space or pointer activation changes its checked state", async () => {
    const user = userEvent.setup();
    function Preferences() {
      const [checked, setChecked] = useState(false);
      return <Switch label="재고 알림" checked={checked} onChange={setChecked} />;
    }
    const { container } = render(<Preferences />);

    const toggle = screen.getByRole("switch", { name: "재고 알림" });
    expect(toggle).not.toBeChecked();
    await user.tab();
    expect(toggle).toHaveFocus();
    await user.keyboard(" ");
    expect(screen.getByRole("switch", { name: "재고 알림", checked: true })).toBe(toggle);
    await user.click(screen.getByText("재고 알림"));
    expect(screen.getByRole("switch", { name: "재고 알림", checked: false })).toBe(toggle);
    expect(await axe(container)).toHaveNoViolations();
  });

  it("reports the next checked state and reflects only the controlled prop", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { rerender } = render(<Switch label="재고 알림" checked={false} onChange={onChange} />);
    const toggle = screen.getByRole("switch", { name: "재고 알림" });
    await user.click(toggle);
    expect(onChange).toHaveBeenCalledWith(true);
    expect(toggle).not.toBeChecked();
    rerender(<Switch label="재고 알림" checked onChange={onChange} />);
    expect(toggle).toBeChecked();
  });

  it("uses native disabled semantics for both pointer and keyboard", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<><Switch label="재고 알림" checked disabled onChange={onChange} /><button type="button">다음 제어</button></>);
    const toggle = screen.getByRole("switch", { name: "재고 알림", checked: true });
    expect(toggle).toBeDisabled();
    await user.click(screen.getByText("재고 알림"));
    await user.tab();
    expect(screen.getByRole("button", { name: "다음 제어" })).toHaveFocus();
    expect(onChange).not.toHaveBeenCalled();
  });
});
