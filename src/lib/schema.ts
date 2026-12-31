import { z } from "zod";
import {
  FIELD_LIMITS,
  FIRST_GRADUATION_YEAR,
  PLATFORM_FEATURE_OPTIONS,
  PLATFORM_INTEREST_OPTIONS,
} from "./constants";
import { getCountryByIso, getCountryByName } from "./countries";
import { normalizePhoneNumber } from "./phone";
import { sanitizeText } from "./sanitize";

const currentYear = () => new Date().getFullYear();

const requiredText = (label: string, max: number) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required.`)
    .max(max, `${label} is too long.`);

export const alumniFormSchema = z
  .object({
    fullName: requiredText("Full name", FIELD_LIMITS.fullName),
    school: requiredText("School", FIELD_LIMITS.school),
    graduationYear: z
      .string()
      .trim()
      .min(1, "Graduation year is required.")
      .refine((value) => /^\d{4}$/.test(value), "Please choose a graduation year.")
      .refine((value) => {
        const year = Number(value);
        return year >= FIRST_GRADUATION_YEAR && year <= currentYear();
      }, "Please choose a year between 2011 and the current year."),
    email: z
      .string()
      .trim()
      .min(1, "Email address is required.")
      .max(FIELD_LIMITS.email, "Email address is too long.")
      .pipe(z.email("Please enter a valid email address.")),
    phoneCountry: z
      .string()
      .trim()
      .min(1, "Please choose a country code.")
      .refine((value) => Boolean(getCountryByIso(value)), "Please choose a valid country code."),
    phoneNumber: requiredText("Phone number", FIELD_LIMITS.phone),
    country: requiredText("Country", FIELD_LIMITS.country).refine(
      (value) => Boolean(getCountryByName(value) || getCountryByIso(value)),
      "Please choose a country from the list.",
    ),
    city: requiredText("City or town", FIELD_LIMITS.city),
    currentActivity: requiredText("Current activity", FIELD_LIMITS.currentActivity),
    platformInterest: z.enum(PLATFORM_INTEREST_OPTIONS, {
      error: "Please choose one option.",
    }),
    preferredFeatures: z.array(z.enum(PLATFORM_FEATURE_OPTIONS)).default([]),
    otherSuggestion: z
      .string()
      .trim()
      .max(FIELD_LIMITS.otherSuggestion, "Your suggestion is too long.")
      .optional()
      .default(""),
    consent: z.boolean().refine((value) => value === true, {
      message: "Please confirm that we can store these details and contact you.",
    }),
    honeypot: z.string().max(FIELD_LIMITS.honeypot).optional().default(""),
    idempotencyKey: z
      .string()
      .trim()
      .min(8, "Please try submitting the form again.")
      .max(FIELD_LIMITS.idempotencyKey),
  })
  .superRefine((values, ctx) => {
    const phone = normalizePhoneNumber(values.phoneNumber, values.phoneCountry);
    if (!phone) {
      ctx.addIssue({
        code: "custom",
        path: ["phoneNumber"],
        message: "Please enter a valid phone number, including the country code if needed.",
      });
    }

    if (values.preferredFeatures.includes("Other") && !values.otherSuggestion.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["otherSuggestion"],
        message: "Please share a short suggestion, or unselect Other.",
      });
    }
  });

export type AlumniFormValues = z.input<typeof alumniFormSchema>;
export type AlumniFormParsed = z.output<typeof alumniFormSchema>;

export const alumniClientSchema = alumniFormSchema;

export function parseAlumniSubmission(payload: unknown) {
  return alumniFormSchema.safeParse(payload);
}

export function sanitizeIncomingPayload(payload: Record<string, unknown>) {
  const preferredFeatures = Array.isArray(payload.preferredFeatures)
    ? payload.preferredFeatures.filter((item): item is string => typeof item === "string")
    : [];

  return {
    fullName: sanitizeText(payload.fullName, FIELD_LIMITS.fullName),
    school: sanitizeText(payload.school, FIELD_LIMITS.school),
    graduationYear: sanitizeText(payload.graduationYear, 4),
    email: sanitizeText(payload.email, FIELD_LIMITS.email).toLowerCase(),
    phoneCountry: sanitizeText(payload.phoneCountry, 2).toUpperCase(),
    phoneNumber: sanitizeText(payload.phoneNumber, FIELD_LIMITS.phone),
    country: sanitizeText(payload.country, FIELD_LIMITS.country),
    city: sanitizeText(payload.city, FIELD_LIMITS.city),
    currentActivity: sanitizeText(payload.currentActivity, FIELD_LIMITS.currentActivity),
    platformInterest: sanitizeText(payload.platformInterest, 40),
    preferredFeatures,
    otherSuggestion: sanitizeText(payload.otherSuggestion, FIELD_LIMITS.otherSuggestion),
    consent: payload.consent === true,
    honeypot: sanitizeText(payload.honeypot, FIELD_LIMITS.honeypot),
    idempotencyKey: sanitizeText(payload.idempotencyKey, FIELD_LIMITS.idempotencyKey),
  };
}
