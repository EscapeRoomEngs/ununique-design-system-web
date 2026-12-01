import { useRef, useState, type MouseEvent } from "react";
import { Icon } from "../atom/Icon.js";

export interface PaginationProps {
  currentPageIndex?: number;
  totalPageCnt?: number;
  onPageChange?: (value: number) => void;
  "aria-label"?: string;
}

const arrowClassName = "appearance-none border-0 bg-transparent p-0 cursor-pointer focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-uui-focus-brand disabled:cursor-not-allowed";
type PageDraft = { pageIndex: number; pageCount: number; text: string };

export default function Pagination({
  currentPageIndex = 0,
  totalPageCnt = 0,
  onPageChange,
  "aria-label": label = "페이지 탐색",
}: PaginationProps) {
  const pageCount = Number.isFinite(totalPageCnt) ? Math.max(0, Math.floor(totalPageCnt)) : 0;
  const lastIndex = Math.max(0, pageCount - 1);
  const requestedIndex = Number.isFinite(currentPageIndex) ? Math.floor(currentPageIndex) : 0;
  const pageIndex = Math.min(lastIndex, Math.max(0, requestedIndex));
  const isFirstPage = pageIndex === 0;
  const isLastPage = pageIndex === lastIndex;
  const [draft, setDraft] = useState<PageDraft | null>(null);
  const consumedDraft = useRef<PageDraft | null>(null);
  const inputText = draft?.pageIndex === pageIndex && draft.pageCount === pageCount ? draft.text : null;

  if (draft && inputText === null) setDraft(null);

  function discardDraft() {
    // A consumer can move focus inside onPageChange before React commits this update.
    consumedDraft.current = draft;
    setDraft(null);
  }

  function requestPage(index: number) {
    discardDraft();
    const nextIndex = Math.min(lastIndex, Math.max(0, index));
    if (pageCount > 1 && nextIndex !== pageIndex) onPageChange?.(nextIndex);
  }

  function commitDraft() {
    if (inputText && consumedDraft.current !== draft) requestPage(Number(inputText) - 1);
    else discardDraft();
  }

  function keepInputFocusedUntilClick(event: MouseEvent<HTMLButtonElement>) {
    // Let the arrow click discard the draft before any input blur can commit it.
    if (event.button === 0 && inputText !== null) event.preventDefault();
  }

  return (
    <nav aria-label={label} className="flex flex-wrap items-center justify-center gap-2 sm:gap-4">
      <button aria-label="이전 페이지" disabled={isFirstPage} type="button" className={arrowClassName}
        onMouseDown={keepInputFocusedUntilClick} onClick={() => requestPage(pageIndex - 1)}>
        <Icon iconNm="chevronLeft" iconColor={isFirstPage ? "tertiary" : "primary"} />
      </button>
      <div className="rounded-lg border border-uui-border-default focus-within:border-uui-text-primary">
        <input
          aria-label="현재 페이지"
          type="text"
          inputMode="numeric"
          disabled={pageCount <= 1}
          className="box-border h-10 w-[68px] bg-transparent px-2.5 py-2 text-center outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-uui-focus-brand"
          value={inputText ?? String(pageCount === 0 ? 0 : pageIndex + 1)}
          onChange={(event) => setDraft({ pageIndex, pageCount, text: event.currentTarget.value.replace(/[^0-9]/g, "") })}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              commitDraft();
            }
            if (event.key === "Escape" && inputText !== null) {
              event.preventDefault();
              discardDraft();
            }
          }}
          onBlur={commitDraft}
        />
      </div>
      <p className="m-0" aria-hidden="true">/</p>
      <p className="m-0"><span className="sr-only">전체 페이지 </span>{pageCount}</p>
      <button aria-label="다음 페이지" disabled={isLastPage} type="button" className={arrowClassName}
        onMouseDown={keepInputFocusedUntilClick} onClick={() => requestPage(pageIndex + 1)}>
        <Icon iconNm="chevronRight" iconColor={isLastPage ? "tertiary" : "primary"} />
      </button>
    </nav>
  );
}
