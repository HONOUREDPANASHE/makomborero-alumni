"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { COUNTRIES, DEFAULT_PHONE_COUNTRY, getCountryByIso, searchCountries } from "@/lib/countries";
import { detectCountryFromPhone } from "@/lib/phone";

type PhoneFieldProps = {
  countryIso: string;
  phoneNumber: string;
  countryError?: string;
  phoneError?: string;
  onCountryChange: (iso: string) => void;
  onPhoneChange: (value: string) => void;
  onPhoneBlur?: () => void;
};

export function PhoneField({
  countryIso,
  phoneNumber,
  countryError,
  phoneError,
  onCountryChange,
  onPhoneChange,
  onPhoneBlur,
}: PhoneFieldProps) {
  const selected = getCountryByIso(countryIso) ?? getCountryByIso(DEFAULT_PHONE_COUNTRY);
  const listId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const error = phoneError || countryError;

  const filtered = useMemo(() => searchCountries(query), [query]);

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    }
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, []);

  return (
    <div ref={containerRef}>
      <label htmlFor="phoneNumber" className="mb-1.5 block text-sm font-semibold text-ink">
        Phone Number <span className="text-olive-deep">*</span>
      </label>
      <div
        className={`flex h-11 overflow-visible rounded-lg border bg-white ${
          error ? "border-danger" : "border-line focus-within:border-olive-deep"
        }`}
      >
        <div className="relative shrink-0">
          <button
            id="phoneCountry"
            type="button"
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls={listId}
            className="flex h-11 items-center gap-1 border-r border-line px-3 text-sm font-semibold text-ink"
            onClick={() => setOpen((value) => !value)}
          >
            +{selected?.dial ?? "263"}
            <ChevronDown className="h-4 w-4 text-muted" aria-hidden="true" />
          </button>
          {open ? (
            <div className="absolute left-0 z-20 mt-1 w-64 rounded-lg border border-line bg-white p-2">
              <input
                aria-label="Search country code"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search country"
                className="mb-2 h-10 w-full rounded-md border border-line px-2 text-sm outline-none focus:border-olive-deep"
              />
              <ul id={listId} role="listbox" className="max-h-48 overflow-auto">
                {filtered.map((country) => (
                  <li key={country.iso}>
                    <button
                      type="button"
                      className={`flex min-h-10 w-full items-center justify-between px-2 text-left text-sm ${
                        country.iso === countryIso ? "font-semibold text-olive-deep" : "text-ink"
                      }`}
                      onClick={() => {
                        onCountryChange(country.iso);
                        setOpen(false);
                        setQuery("");
                      }}
                    >
                      <span>{country.name}</span>
                      <span>+{country.dial}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
        <input
          id="phoneNumber"
          name="phoneNumber"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={phoneNumber}
          placeholder="77 123 4567"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "phoneNumber-error" : "phoneNumber-helper"}
          className="h-11 min-w-0 flex-1 bg-transparent px-3 text-base text-ink outline-none"
          onChange={(event) => {
            const next = event.target.value;
            onPhoneChange(next);
            const detected = detectCountryFromPhone(next);
            if (detected) {
              onCountryChange(detected);
            }
          }}
          onPaste={(event) => {
            const pasted = event.clipboardData.getData("text");
            const detected = detectCountryFromPhone(pasted);
            if (detected) {
              onCountryChange(detected);
            }
          }}
          onBlur={onPhoneBlur}
        />
      </div>
      <p id="phoneNumber-helper" className="mt-1.5 text-sm text-muted">
        Your WhatsApp number, if you have one.
      </p>
      {error ? (
        <p id="phoneNumber-error" className="mt-1.5 text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}
      <span className="sr-only">{COUNTRIES.length} country codes available</span>
    </div>
  );
}
