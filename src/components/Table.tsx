import { useId, type TableHTMLAttributes, type ThHTMLAttributes } from "react";
import { cn } from "../lib/cn.js";

export interface TableProps extends TableHTMLAttributes<HTMLTableElement> {
  caption: string;
}

export function Table({ caption, className, children, ...props }: TableProps) {
  const captionId = useId();

  return (
    <div
      role="region"
      aria-labelledby={captionId}
      tabIndex={0}
      className="uui-root min-w-0 max-w-full overflow-x-auto rounded-lg focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-uui-focus-brand"
      onKeyDown={(event) => {
        const region = event.currentTarget;
        if (event.defaultPrevented || event.target !== region || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        if (region.scrollWidth <= region.clientWidth) return;

        // WebKit can skip native scrolling after focus moves from an editable field.
        event.preventDefault();
        region.scrollLeft += event.key === "ArrowRight" ? 40 : -40;
      }}
    >
      <table
        {...props}
        className={cn(
          "w-full border-collapse bg-uui-surface-primary text-sm text-uui-text-primary",
          "[&_thead]:bg-uui-surface-secondary",
          "[&_td]:border-0 [&_td]:border-b [&_td]:border-solid [&_td]:border-uui-border-default [&_td]:p-3 [&_td]:text-start",
          "[&_th]:border-0 [&_th]:border-b [&_th]:border-solid [&_th]:border-uui-border-default [&_th]:p-3 [&_th]:text-start",
          className,
        )}
      >
        <caption id={captionId} className="caption-top p-3 text-start font-semibold">{caption}</caption>
        {children}
      </table>
    </div>
  );
}

export type TableSortDirection = "ascending" | "descending";

export interface TableHeaderCellProps extends Omit<ThHTMLAttributes<HTMLTableCellElement>, "scope" | "aria-sort"> {
  sort?: { direction?: TableSortDirection; onSort: () => void };
}

const sortMarkers = { ascending: "▲", descending: "▼" };

export function TableHeaderCell({ sort, children, ...props }: TableHeaderCellProps) {
  const direction = sort?.direction;

  return (
    <th {...props} scope="col" aria-sort={direction}>
      {sort ? (
        <button
          type="button"
          onClick={sort.onSort}
          className="inline-flex cursor-pointer items-center gap-2 rounded border-0 bg-transparent p-0 text-start text-sm font-[family-name:inherit] font-semibold text-current focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-uui-focus-brand"
        >
          {children}
          <span aria-hidden="true" className="text-uui-text-secondary">{direction ? sortMarkers[direction] : "↕"}</span>
        </button>
      ) : children}
    </th>
  );
}
