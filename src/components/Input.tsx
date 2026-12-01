import { ButtonHTMLAttributes, InputHTMLAttributes, KeyboardEvent, useCallback, useId, useRef, useState } from "react";
import { Icon } from "../atom/Icon.js";
import { Body } from "../atom/Text.js";
import { optionElementId, useDismissListbox, useScrollToListboxOption } from "./listbox.js";

const widths = { Small: "w-[328px]", Medium: "w-[440px]", Large: "w-[672px]" };
type InputSize = keyof typeof widths;

export interface TextFieldsProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "size"> {
  value: string;
  onChange?: (value: string) => void;
  isError?: () => boolean;
  size?: InputSize;
  fullWidth?: boolean;
}

export function TextField({ size = "Small", fullWidth = false, type = "text", placeholder = "입력", disabled = false, value = "", maxLength = 1000, onChange, isError, "aria-invalid": ariaInvalid, ...props }: TextFieldsProps) {
  const [isPasswordVisible, setPasswordVisible] = useState(false);
  const textType = type === "password" && isPasswordVisible ? "text" : type;
  const error = isError?.() ?? false;

  return <div className={`${fullWidth ? "w-full box-border" : widths[size]} flex h-11 items-center gap-4 rounded border bg-uui-surface-primary px-[15px] py-3 ${error ? "border-uui-border-negative focus-within:outline-2 focus-within:outline-solid focus-within:outline-offset-2 focus-within:outline-uui-focus-negative" : "border-uui-border-default focus-within:border-uui-border-tertiary"} ${disabled ? "bg-uui-surface-tertiary" : ""}`}>
    <input {...props} aria-invalid={error ? true : ariaInvalid} type={textType} value={value} disabled={disabled} placeholder={placeholder} className="min-w-0 flex-1 border-0 bg-transparent text-sm leading-[1.3] text-uui-text-primary outline-none placeholder:text-uui-text-placeholder disabled:text-uui-text-secondary" onChange={(event) => onChange?.(event.target.value.slice(0, maxLength))} />
    {!disabled && value && <div className="flex items-center gap-1">
      {type === "password" && <button aria-label="비밀번호 표시 전환" type="button" className="grid size-5 cursor-pointer place-items-center rounded bg-transparent focus-visible:outline-solid focus-visible:outline-1 focus-visible:outline-uui-focus-brand" onMouseDown={(event) => event.preventDefault()} onClick={() => setPasswordVisible((visible) => !visible)}><Icon iconNm={isPasswordVisible ? "visible" : "invisible"} iconSize={16} iconColor="tertiary" /></button>}
      <button aria-label="입력 지우기" type="button" className="grid size-5 cursor-pointer place-items-center rounded bg-transparent focus-visible:outline-solid focus-visible:outline-1 focus-visible:outline-uui-focus-brand" onMouseDown={(event) => event.preventDefault()} onClick={() => onChange?.("")}><Icon iconNm="close" iconSize={16} iconColor="tertiary" /></button>
    </div>}
  </div>;
}

export type DropdownOption = Record<string, string | number>;
export interface DropdownProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  keyValue?: { id: string; name: string };
  optionList?: DropdownOption[];
  selected?: DropdownOption;
  onChange?: (value: DropdownOption) => void;
  placeholder?: string;
  disabled?: boolean;
  size?: InputSize;
  fullWidth?: boolean;
}

export function Dropdown({ size = "Small", fullWidth = false, selected = {}, placeholder = "선택", keyValue = { id: "id", name: "name" }, optionList = [], disabled = false, onChange, onBlur, onClick, onKeyDown, className, id, ...props }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>();
  const generatedId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeListbox = useCallback(() => setOpen(false), []);
  const triggerId = id ?? `${generatedId}-trigger`;
  const listboxId = `${generatedId}-listbox`;
  const label = selected[keyValue.name];
  const accessibleLabel = props["aria-label"] ?? (props["aria-labelledby"] ? undefined : String(label ?? placeholder));
  const isUnavailable = disabled || !optionList.length;
  const selectedIndex = optionList.findIndex((option) => option[keyValue.id] === selected[keyValue.id]);
  const initialIndex = selectedIndex >= 0 ? selectedIndex : 0;
  const width = fullWidth ? "w-full" : widths[size];
  const isOpen = open && !isUnavailable;
  if (open && isUnavailable) setOpen(false);

  const optionIds = optionList.map((option, index) => option[keyValue.id] === undefined
    ? `${listboxId}-index-${index}`
    : optionElementId(listboxId, option[keyValue.id]));
  const matchingIndex = optionIds.indexOf(activeId ?? "");
  const activeIndex = matchingIndex < 0 ? initialIndex : matchingIndex;
  const activeOptionId = isOpen ? optionIds[activeIndex] : undefined;
  useDismissListbox(rootRef, isOpen, closeListbox);
  useScrollToListboxOption(rootRef, activeOptionId);

  const activateOption = (index: number) => setActiveId(optionIds[index]);
  const openListbox = (index = initialIndex) => {
    activateOption(index);
    setOpen(true);
  };

  const selectOption = (index: number, restoreFocus = true) => {
    const option = optionList[index];
    if (!option) return;
    onChange?.(option);
    closeListbox();
    if (restoreFocus) triggerRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || isUnavailable) return;

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (!isOpen) openListbox();
        else activateOption((activeIndex + 1) % optionList.length);
        break;
      case "ArrowUp":
        event.preventDefault();
        if (!isOpen) openListbox(optionList.length - 1);
        else activateOption((activeIndex - 1 + optionList.length) % optionList.length);
        break;
      case "Home":
        event.preventDefault();
        if (!isOpen) openListbox(0);
        else activateOption(0);
        break;
      case "End":
        event.preventDefault();
        if (!isOpen) openListbox(optionList.length - 1);
        else activateOption(optionList.length - 1);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        if (isOpen) selectOption(activeIndex);
        else openListbox();
        break;
      case "Escape":
        if (isOpen) {
          event.preventDefault();
          closeListbox();
        }
        break;
      case "Tab":
        if (isOpen) selectOption(activeIndex, false);
        break;
    }
  };

  return <div ref={rootRef} className={`${width} relative max-w-full`}>
    <button {...props} ref={triggerRef} id={triggerId} role="combobox" type="button" disabled={isUnavailable} aria-label={accessibleLabel} aria-expanded={isOpen} aria-haspopup="listbox" aria-controls={isOpen ? listboxId : undefined} aria-activedescendant={activeOptionId} className={`${width} box-border flex h-11 max-w-full items-center justify-between rounded border ${isOpen ? "border-uui-border-tertiary" : "border-uui-border-default"} bg-uui-surface-primary px-[15px] py-3 focus-visible:border-uui-border-tertiary ${isUnavailable ? "bg-uui-surface-tertiary text-uui-text-secondary" : "cursor-pointer"} ${className ?? ""}`} onBlur={(event) => {
      onBlur?.(event);
      if (!rootRef.current?.contains(event.relatedTarget)) closeListbox();
    }} onClick={(event) => {
      onClick?.(event);
      if (!event.defaultPrevented) {
        if (isOpen) closeListbox();
        else openListbox();
      }
    }} onKeyDown={handleKeyDown}>
      <Body className={label === undefined && !isUnavailable ? "text-uui-text-placeholder" : undefined}>{label ?? placeholder}</Body>
      <span aria-hidden="true" className="grid size-5 place-items-center rounded bg-transparent"><Icon iconNm={isOpen ? "chevronLess" : "chevronMore"} iconSize={16} iconColor="secondary" /></span>
    </button>
    {isOpen && <div id={listboxId} role="listbox" aria-label={accessibleLabel} aria-labelledby={props["aria-labelledby"]} className="absolute top-12 left-0 z-10 box-border max-h-52 w-full overflow-auto rounded border border-uui-border-tertiary bg-uui-surface-primary">{optionList.map((option, index) => <div id={optionIds[index]} role="option" aria-selected={selectedIndex === index} className={`block box-border h-11 w-full cursor-pointer px-[15px] py-3 text-left hover:bg-uui-surface-secondary active:bg-uui-surface-tertiary focus-visible:outline-2 focus-visible:outline-uui-focus-brand ${activeIndex === index ? "bg-uui-surface-secondary" : "bg-transparent"}`} key={optionIds[index]} onMouseEnter={() => activateOption(index)} onMouseDown={(event) => event.preventDefault()} onClick={() => selectOption(index)}><Body>{option[keyValue.name] ?? "-"}</Body></div>)}</div>}
  </div>;
}

export interface ChoiceProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> {
  id: string;
  value: string;
  label?: string;
  checked: boolean;
  onChange?: (value: string) => void;
  color?: string;
}

function Choice({ type, icon, value, label = value, checked, disabled, color = "negative", required, onChange, ...props }: ChoiceProps & { type: "radio" | "checkbox"; icon: string }) {
  return (
    <label className={`flex items-center gap-2 py-2.5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-uui-focus-brand ${disabled ? "cursor-not-allowed" : "cursor-pointer"}`}>
      <input {...props} className={props.className ?? "sr-only"} type={type} value={value} checked={checked} disabled={disabled} required={required} onChange={() => onChange?.(value)} />
      <Icon iconNm={icon} iconColor={color} iconColorHex={color} aria-hidden="true" />
      <span className="font-[family-name:var(--uui-font-sans)] text-[15px] leading-[1.3] font-normal">
        {label}{required && <span aria-hidden="true" className="ml-0.5 text-uui-text-negative">*</span>}
      </span>
    </label>
  );
}

export function Radio(props: ChoiceProps) {
  return <Choice {...props} type="radio" icon={props.checked ? "radio" : "unchecked"} />;
}

export function Checkbox({ isSquared = false, ...props }: ChoiceProps & { isSquared?: boolean }) {
  const checkedIcon = isSquared ? "checkedSquare" : "checked";
  const uncheckedIcon = isSquared ? "uncheckedSquare" : "unchecked";
  return <Choice {...props} type="checkbox" icon={props.checked ? checkedIcon : uncheckedIcon} />;
}
