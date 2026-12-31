import {
  parsePhoneNumberFromString,
  type CountryCode,
} from "libphonenumber-js";
import { DEFAULT_PHONE_COUNTRY, getCountryByIso } from "./countries";

export type NormalizedPhone = {
  e164: string;
  countryIso: string;
};

export function normalizePhoneNumber(
  rawPhone: string,
  countryIso = DEFAULT_PHONE_COUNTRY,
): NormalizedPhone | null {
  const trimmed = rawPhone.trim();
  if (!trimmed) return null;

  const fallbackCountry = (getCountryByIso(countryIso)?.iso ??
    DEFAULT_PHONE_COUNTRY) as CountryCode;

  const parsed =
    parsePhoneNumberFromString(trimmed) ??
    parsePhoneNumberFromString(trimmed, fallbackCountry);

  if (!parsed || !parsed.isValid()) {
    return null;
  }

  return {
    e164: parsed.format("E.164"),
    countryIso: parsed.country ?? fallbackCountry,
  };
}

export function detectCountryFromPhone(rawPhone: string) {
  const parsed = parsePhoneNumberFromString(rawPhone.trim());
  return parsed?.country;
}
