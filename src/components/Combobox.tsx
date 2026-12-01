import { useCallback, useId, useRef, useState, type InputHTMLAttributes, type KeyboardEvent } from "react";
import { cn } from "../lib/cn.js";
import { optionElementId, useDismissListbox, useScrollToListboxOption } from "./listbox.js";

export interface ComboboxOption {
  id: string | number;
  name: string;
}

export interface ComboboxProps<TOption extends ComboboxOption = ComboboxOption> extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "defaultValue" | "onChange" | "onSelect" | "size"> {
  value: string;
  onInputChange: (value: string) => void;
  options: readonly TOption[];
  selectedId?: ComboboxOption["id"];
  onSelect: (option: TOption) => void;
  loading?: boolean;
}

export function Combobox<TOption extends ComboboxOption>({
  value, onInputChange, options, selectedId, onSelect, loading = false,
  disabled, readOnly, className, onBlur, onClick, onCompositionStart, onCompositionEnd, onKeyDown, ...props
}: ComboboxProps<TOption>) {
  const [open, setOpen] = useState(false);
  const [activeOptionId, setActiveOptionId] = useState<ComboboxOption["id"]>();
  const rootRef = useRef<HTMLDivElement>(null);
  const composing = useRef(false);
  const listboxId = `${useId()}-search-listbox`;
  const unavailable = Boolean(disabled || readOnly);
  const isOpen = open && !unavailable;
  const showListbox = isOpen && (loading || options.length > 0);
  const activeIndex = isOpen && !loading ? options.findIndex(({ id }) => id === activeOptionId) : -1;
  const activeId = activeIndex < 0 ? undefined : optionElementId(listboxId, options[activeIndex].id);
  const status = isOpen ? (loading ? "검색 중" : !options.length ? "검색 결과가 없습니다" : "") : "";

  if (open && unavailable) setOpen(false);

  const close = useCallback(() => {
    setOpen(false);
    setActiveOptionId(undefined);
  }, []);
  useDismissListbox(rootRef, isOpen, close);
  useScrollToListboxOption(rootRef, activeId);

  const select = (option: TOption) => {
    onSelect(option);
    close();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || unavailable || composing.current || event.nativeEvent.isComposing || event.keyCode === 229) return;

    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp": {
        event.preventDefault();
        setOpen(true);
        if (!loading && options.length) {
          const offset = event.key === "ArrowDown" ? 1 : -1;
          const nextIndex = activeIndex < 0
            ? offset === 1 ? 0 : options.length - 1
            : (activeIndex + offset + options.length) % options.length;
          setActiveOptionId(options[nextIndex].id);
        }
        break;
      }
      case "Enter":
        if (isOpen) {
          event.preventDefault();
          if (activeIndex >= 0) select(options[activeIndex]);
        }
        break;
      case "Escape":
        if (isOpen) {
          event.preventDefault();
          close();
        }
        break;
      case "Tab":
        close();
        break;
    }
  };

  return (
    <div ref={rootRef} className="relative w-full">
      <input
        {...props}
        type="text"
        role="combobox"
        value={value}
        disabled={disabled}
        readOnly={readOnly}
        aria-autocomplete="list"
        aria-expanded={showListbox}
        aria-controls={showListbox ? listboxId : undefined}
        aria-activedescendant={activeId}
        className={cn(
          "box-border h-11 w-full rounded border border-uui-border-default bg-uui-surface-primary px-[15px] py-3 text-sm text-uui-text-primary placeholder:text-uui-text-placeholder focus-visible:border-uui-border-tertiary disabled:bg-uui-surface-tertiary disabled:text-uui-text-secondary",
          isOpen && "border-uui-border-tertiary",
          className,
        )}
        onChange={(event) => {
          onInputChange(event.target.value);
          setActiveOptionId(undefined);
          setOpen(true);
        }}
        onBlur={(event) => {
          onBlur?.(event);
          if (!rootRef.current?.contains(event.relatedTarget)) close();
        }}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented && !unavailable) setOpen(true);
        }}
        onCompositionStart={(event) => {
          composing.current = true;
          onCompositionStart?.(event);
        }}
        onCompositionEnd={(event) => {
          composing.current = false;
          onCompositionEnd?.(event);
        }}
        onKeyDown={handleKeyDown}
      />
      {isOpen && (
        <div className="absolute top-12 left-0 z-10 box-border w-full rounded border border-uui-border-tertiary bg-uui-surface-primary">
          {showListbox && <div id={listboxId} role="listbox" aria-label="검색 결과" aria-busy={loading || undefined} className="max-h-52 overflow-auto">
            {!loading && options.map((option) => {
              const id = optionElementId(listboxId, option.id);
              return <div
                key={id}
                id={id}
                role="option"
                aria-selected={option.id === selectedId}
                className={cn("cursor-pointer px-[15px] py-3 text-sm text-uui-text-primary hover:bg-uui-surface-secondary", id === activeId && "bg-uui-surface-secondary")}
                onMouseMove={() => setActiveOptionId(option.id)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => select(option)}
              >{option.name}</div>;
            })}
          </div>}
          {status && <div aria-hidden="true" className="px-[15px] py-3 text-sm text-uui-text-secondary">{status}</div>}
        </div>
      )}
      <div role="status" className="sr-only">{status}</div>
    </div>
  );
}
