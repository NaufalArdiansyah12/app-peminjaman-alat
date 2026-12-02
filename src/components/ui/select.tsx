"use client";

import * as React from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
}

export function ModernSelect({
  options,
  value,
  defaultValue = "",
  onValueChange,
  name,
  placeholder = "Pilih opsi...",
  className,
}: {
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
  placeholder?: string;
  className?: string;
}) {
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = React.useState(defaultValue);
  const currentValue = isControlled ? value : internalValue;

  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return;
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  const selected = options.find((o) => o.value === currentValue);

  function selectOption(nextVal: string) {
    if (!isControlled) setInternalValue(nextVal);
    onValueChange?.(nextVal);
    setOpen(false);
  }

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      {name && <input type="hidden" name={name} value={currentValue} />}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className={cn(
          "flex h-10 w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 text-sm text-slate-900 transition-all hover:border-slate-300 hover:bg-white focus:border-[#F95715] focus:bg-white focus:ring-3 focus:ring-[#F95715]/15 focus:outline-none",
          open && "border-[#F95715] bg-white ring-3 ring-[#F95715]/15",
        )}
      >
        <span className={cn("truncate", !selected && "text-slate-400")}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150",
            open && "rotate-180 text-[#F95715]",
          )}
        />
      </button>

      {open && (
        <div className="absolute left-0 z-50 mt-1.5 max-h-60 w-full min-w-[180px] overflow-y-auto rounded-xl border border-slate-200/90 bg-white p-1.5 shadow-lg animate-in fade-in zoom-in-95 duration-100">
          {options.map((opt) => {
            const active = opt.value === currentValue;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => selectOption(opt.value)}
                className={cn(
                  "flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors",
                  active
                    ? "bg-[#FFF1EB] font-medium text-[#EA580C]"
                    : "text-slate-700 hover:bg-slate-100/80",
                )}
              >
                <span className="truncate">{opt.label}</span>
                {active && <Check className="h-3.5 w-3.5 shrink-0 text-[#F95715]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
