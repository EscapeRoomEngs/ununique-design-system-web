import { describe, expect, it } from "vitest";
import { Button, Combobox, cssTokens, ListToolbar, Pagination, Status, Switch, Table, TableHeaderCell } from "./index.ts";

describe("package entry", () => {
  it("exports the Button component", () => {
    expect(Button).toBeTypeOf("function");
  });

  it("exports the controls and CSS token references for operational screens", () => {
    for (const component of [Combobox, ListToolbar, Pagination, Status, Switch, Table, TableHeaderCell]) {
      expect(component).toBeTypeOf("function");
    }
    expect(cssTokens.border.strong).toBe("var(--color-uui-border-strong)");
  });
});
