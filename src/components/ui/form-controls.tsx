"use client";

import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { useId, type ComponentProps } from "react";

// shadcn/ui primitives adapted to the TUCS admin tokens.
export function Textarea({ className = "", ...props }: ComponentProps<"textarea">) {
  return <textarea data-slot="textarea" className={`cms-input ${className}`} {...props} />;
}

type Option = Readonly<{ value: string; label: string }>;
const emptyOption = "__cms_none__";

export function SelectField({ label, hint, value, options, onValueChange, placeholder, required = false }: {
  label: string; hint?: string; value: string; options: readonly Option[];
  onValueChange: (value: string) => void; placeholder?: string; required?: boolean;
}) {
  const id = useId();
  const radixValue = (value: string) => value || (options.some(option => option.value === "") ? emptyOption : "");
  return <div className="cms-field">
    <label id={`${id}-label`} htmlFor={id}>{label}</label>
    <SelectPrimitive.Root value={radixValue(value)} required={required}
      onValueChange={value => onValueChange(value === emptyOption ? "" : value)}>
      <SelectPrimitive.Trigger id={id} className="cms-input cms-select-trigger" aria-labelledby={`${id}-label`}
        aria-describedby={hint ? `${id}-hint` : undefined} data-slot="select-trigger">
        <SelectPrimitive.Value placeholder={placeholder} />
        <SelectPrimitive.Icon asChild><ChevronDown size={16} aria-hidden="true" /></SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content position="popper" sideOffset={6} align="start" className="cms-select-content">
          <SelectPrimitive.ScrollUpButton className="cms-select-scroll"><ChevronUp size={14} /></SelectPrimitive.ScrollUpButton>
          <SelectPrimitive.Viewport>
            {options.map(option => <SelectPrimitive.Item key={option.value} className="cms-select-option" value={radixValue(option.value)}>
              <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
              <SelectPrimitive.ItemIndicator className="cms-select-indicator"><Check size={16} aria-hidden="true" /></SelectPrimitive.ItemIndicator>
            </SelectPrimitive.Item>)}
          </SelectPrimitive.Viewport>
          <SelectPrimitive.ScrollDownButton className="cms-select-scroll"><ChevronDown size={14} /></SelectPrimitive.ScrollDownButton>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
    {hint && <small id={`${id}-hint`}>{hint}</small>}
  </div>;
}

export function CheckboxField({ label, ...props }: Omit<ComponentProps<typeof CheckboxPrimitive.Root>, "id"> & { label: string }) {
  const id = useId();
  return <div className="cms-check">
    <CheckboxPrimitive.Root id={id} className="cms-checkbox" data-slot="checkbox" {...props}>
      <CheckboxPrimitive.Indicator><Check size={15} aria-hidden="true" /></CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
    <label htmlFor={id}>{label}</label>
  </div>;
}
