import { useEffect, type RefObject } from "react";

export function optionElementId(listboxId: string, optionId: string | number) {
  return `${listboxId}-option-${encodeURIComponent(JSON.stringify([typeof optionId, String(optionId)]))}`;
}

export function useDismissListbox(root: RefObject<HTMLDivElement | null>, open: boolean, close: () => void) {
  useEffect(() => {
    if (!open || !root.current) return;
    const element = root.current;
    const handlePointerDown = (event: PointerEvent) => {
      if (!event.composedPath().includes(element)) close();
    };

    element.ownerDocument.addEventListener("pointerdown", handlePointerDown, true);
    return () => element.ownerDocument.removeEventListener("pointerdown", handlePointerDown, true);
  }, [root, open, close]);
}

export function useScrollToListboxOption(root: RefObject<HTMLDivElement | null>, activeId: string | undefined) {
  useEffect(() => {
    if (!activeId) return;
    root.current?.ownerDocument.getElementById(activeId)?.scrollIntoView?.({ block: "nearest" });
  }, [root, activeId]);
}
