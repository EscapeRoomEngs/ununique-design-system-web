import { KeyboardEvent, MouseEvent, type ReactNode, useEffect, useId, useRef } from "react";
import { Button, ButtonProps } from "./Button.js";
import { Body, Title } from "../atom/Text.js";

export interface DialogProps {
  title: string;
  messages?: string;
  children?: ReactNode;
  btns: ButtonProps[];
  open?: boolean;
  onClose?: () => void;
  closeOnOverlayClick?: boolean;
}

const focusableSelector = "button, [href], input, select, textarea, summary, [tabindex]";

function getFocusableElements(dialog: HTMLDivElement | null) {
  if (!dialog) return [];

  const candidates = Array.from(dialog.querySelectorAll<HTMLElement>(focusableSelector)).filter((element) => {
    if (element.tabIndex < 0 || element.matches(":disabled") || element.closest("[hidden], [inert]")) return false;
    if (["hidden", "collapse"].includes(getComputedStyle(element).visibility)) return false;

    for (let ancestor: HTMLElement | null = element; ancestor && ancestor !== dialog; ancestor = ancestor.parentElement) {
      if (getComputedStyle(ancestor).display === "none") return false;
      if (ancestor instanceof HTMLDetailsElement && ancestor !== element && !ancestor.open
        && !ancestor.querySelector(":scope > summary")?.contains(element)) return false;
    }
    return true;
  });

  const checkedRadios = candidates.filter((element): element is HTMLInputElement => (
    element instanceof HTMLInputElement && element.type === "radio" && element.checked
  ));
  return candidates.filter((element) => {
    if (!(element instanceof HTMLInputElement) || element.type !== "radio" || !element.name || element.checked) return true;
    return !checkedRadios.some((radio) => radio.name === element.name && radio.form === element.form);
  }).sort((left, right) => (left.tabIndex || Number.MAX_SAFE_INTEGER) - (right.tabIndex || Number.MAX_SAFE_INTEGER));
}

export const Dialog = ({ title, messages, children, btns = [{ text: "닫기" }], open = true, onClose, closeOnOverlayClick = true }: DialogProps) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const generatedId = useId();
  const titleId = `${generatedId}-title`;
  const messagesId = `${generatedId}-messages`;

  useEffect(() => {
    if (!open) return;

    previouslyFocusedRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const firstFocusable = contentRef.current?.hasChildNodes() ? null : getFocusableElements(dialogRef.current)[0];
    (firstFocusable ?? panelRef.current)?.focus();

    return () => previouslyFocusedRef.current?.focus();
  }, [open]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.defaultPrevented) return;

    if (event.key === "Escape") {
      if (onClose) {
        event.preventDefault();
        onClose();
      }
      return;
    }

    if (event.key !== "Tab") return;
    const focusable = getFocusableElements(dialogRef.current);
    if (!focusable.length) {
      event.preventDefault();
      panelRef.current?.focus();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement === panelRef.current || !dialogRef.current?.contains(document.activeElement))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (document.activeElement === last || !dialogRef.current?.contains(document.activeElement))) {
      event.preventDefault();
      first.focus();
    }
  };

  const handleOverlayClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget && closeOnOverlayClick) onClose?.();
  };

  if (!open) return null;

  return <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={messages ? messagesId : undefined} className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 p-4" onClick={handleOverlayClick} onMouseDown={(event) => {
    if (event.target === event.currentTarget) event.preventDefault();
  }} onKeyDown={handleKeyDown}>
    <section ref={panelRef} tabIndex={-1} className="box-border flex max-h-full w-full max-w-[400px] flex-col gap-6 overflow-y-auto rounded-2xl bg-uui-surface-primary p-4 pt-6 [overflow-wrap:anywhere]">
      <Title id={titleId} fontStyle="Small" className="m-0">{title}</Title>
      {messages && <div id={messagesId} className="grid justify-center gap-1">{messages.split(/\\n|\r?\n/).map((line, index) => <Body className="m-0" fontColor="secondary" key={index}>{line}</Body>)}</div>}
      <div ref={contentRef} className="contents">{children}</div>
      <div className="flex flex-col gap-2 min-[400px]:flex-row">{btns.map((button, index) => <Button className="w-full" key={index} {...button} />)}</div>
    </section>
  </div>;
};
