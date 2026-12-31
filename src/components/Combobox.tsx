"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

export type ComboboxOption = {
  value: string;
  label: string;
  keywords?: string;
};

type ComboboxProps = {
  id: string;
  label: string;
  value: string;
  options: ComboboxOption[];
  placeholder?: string;
  required?: boolean;
  error?: string;
  helperText?: string;
  autoComplete?: string;
  hideLabel?: boolean;
  onChange: (value: string) => void;
  onBlur?: () => void;
};

export function Combobox({
  id,
  label,
  value,
  options,
  placeholder = "Search",
  required,
  error,
  helperText,
  autoComplete,
  hideLabel = false,
  onChange,
  onBlur,
}: ComboboxProps) {
  const listId = useId();
  const helperId = `${id}-helper`;
  const errorId = `${id}-error`;
  const containerRef = useRef<HTMLDivElement>(null);
  const selected = options.find((option) => option.value === value);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(selected?.label ?? "");
  const [activeIndex, setActiveIndex] = useState(0);
  const [syncedLabel, setSyncedLabel] = useState(selected?.label ?? "");

  if ((selected?.label ?? "") !== syncedLabel) {
    setSyncedLabel(selected?.label ?? "");
    setQuery(selected?.label ?? "");
  }

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized || normalized === selected?.label.toLowerCase()) {
      return options;
    }
    return options.filter((option) => {
      const haystack = `${option.label} ${option.keywords ?? ""} ${option.value}`.toLowerCase();
      return haystack.includes(normalized);
    });
  }, [options, query, selected?.label]);

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setQuery(selected?.label ?? "");
      }
    }
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [selected?.label]);

  function choose(option: ComboboxOption) {
    onChange(option.value);
    setQuery(option.label);
    setOpen(false);
  }

  return (
    <div ref={containerRef} className="relative">
      <label
        htmlFor={id}
        className={hideLabel ? "sr-only" : "mb-1.5 block text-sm font-semibold text-ink"}
      >
        {label}
        {required && !hideLabel ? <span className="text-olive-deep"> *</span> : null}
      </label>
      <div className="relative">
        <input
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-invalid={Boolean(error)}
          aria-describedby={[helperText ? helperId : null, error ? errorId : null]
            .filter(Boolean)
            .join(" ") || undefined}
          autoComplete={autoComplete}
          value={query}
          placeholder={placeholder}
          className={`h-11 w-full rounded-lg border bg-white px-3 pr-9 text-base text-ink outline-none transition-colors ${
            error ? "border-danger" : "border-line focus:border-olive-deep"
          }`}
          onFocus={() => {
            setOpen(true);
            setActiveIndex(0);
          }}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
            setActiveIndex(0);
          }}
          onBlur={() => {
            onBlur?.();
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setOpen(true);
              setActiveIndex((index) => Math.min(index + 1, Math.max(filtered.length - 1, 0)));
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              setActiveIndex((index) => Math.max(index - 1, 0));
            } else if (event.key === "Enter" && open && filtered[activeIndex]) {
              event.preventDefault();
              choose(filtered[activeIndex]);
            } else if (event.key === "Escape") {
              setOpen(false);
              setQuery(selected?.label ?? "");
            }
          }}
        />
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          aria-hidden="true"
        />
      </div>
      {helperText ? (
        <p id={helperId} className="mt-1.5 text-sm text-muted">
          {helperText}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="mt-1.5 text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}
      {open ? (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-lg border border-line bg-white py-1"
        >
          {filtered.length === 0 ? (
            <li className="px-3 py-2.5 text-sm text-muted">No matches found.</li>
          ) : (
            filtered.map((option, index) => (
              <li key={option.value} role="option" aria-selected={option.value === value}>
                <button
                  type="button"
                  className={`flex min-h-11 w-full items-center px-3 text-left text-sm ${
                    index === activeIndex ? "bg-grey" : "bg-white"
                  } ${option.value === value ? "font-semibold text-olive-deep" : "text-ink"}`}
                  onMouseEnter={() => setActiveIndex(index)}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose(option)}
                >
                  {option.label}
                </button>
              </li>
            ))
          )}
        </ul>
      ) : null}
    </div>
  );
}
