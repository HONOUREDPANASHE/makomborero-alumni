"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import {
  getGraduationYears,
  PLATFORM_FEATURE_OPTIONS,
  PLATFORM_INTEREST_OPTIONS,
} from "@/lib/constants";
import { COUNTRIES, DEFAULT_PHONE_COUNTRY } from "@/lib/countries";
import { alumniClientSchema, type AlumniFormValues } from "@/lib/schema";
import { Combobox } from "./Combobox";
import { PhoneField } from "./PhoneField";

type AlumniFormProps = {
  contactEmail: string | null;
  active: boolean;
  onSuccess: () => void;
};

const COUNTRY_OPTIONS = COUNTRIES.map((country) => ({
  value: country.name,
  label: country.name,
  keywords: country.iso,
}));

const YEAR_OPTIONS = getGraduationYears().map((year) => ({
  value: String(year),
  label: String(year),
}));

const STEPS = [
  {
    title: "Let's start with your Mako journey",
    description: "Tell us a little about your time at Makomborero.",
    progressLabel: "Step 1 of 3 — Your Makomborero journey",
    fields: ["fullName", "school", "graduationYear"] as const,
  },
  {
    title: "Where has life taken you?",
    description: "We'd love to know where you are and what you're currently up to.",
    progressLabel: "Step 2 of 3 — Where are you now?",
    fields: [
      "email",
      "phoneCountry",
      "phoneNumber",
      "country",
      "city",
      "currentActivity",
    ] as const,
  },
  {
    title: "Let's build something together",
    description: "Help us understand what you would most like from your alumni community.",
    progressLabel: "Step 3 of 3 — Help shape the platform",
    fields: ["platformInterest", "preferredFeatures", "otherSuggestion", "consent"] as const,
  },
];

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-sm text-danger" role="alert">
      {message}
    </p>
  );
}

function inputClass(hasError: boolean) {
  return `h-11 w-full rounded-lg border bg-white px-3 text-base text-ink outline-none ${
    hasError ? "border-danger" : "border-line focus:border-olive-deep"
  }`;
}

function stepForField(field: string) {
  return STEPS.findIndex((step) => (step.fields as readonly string[]).includes(field));
}

export function AlumniForm({ contactEmail, active, onSuccess }: AlumniFormProps) {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [completedSteps, setCompletedSteps] = useState(0);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [idempotencyKey, setIdempotencyKey] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);

  const {
    register,
    control,
    handleSubmit,
    setError,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<AlumniFormValues>({
    resolver: zodResolver(alumniClientSchema),
    defaultValues: {
      fullName: "",
      school: "",
      graduationYear: "",
      email: "",
      phoneCountry: DEFAULT_PHONE_COUNTRY,
      phoneNumber: "",
      country: "",
      city: "",
      currentActivity: "",
      platformInterest: undefined,
      preferredFeatures: [],
      otherSuggestion: "",
      consent: false,
      honeypot: "",
      idempotencyKey: "pending-key",
    },
    mode: "onTouched",
    reValidateMode: "onChange",
    shouldUnregister: false,
  });

  const watched = useWatch({ control });
  const selectedFeatures = watched.preferredFeatures ?? [];
  const showOther = selectedFeatures.includes("Other");
  const progress = completedSteps === 0 ? 0 : completedSteps === 1 ? 33 : 67;

  useEffect(() => {
    if (!active) return;
    headingRef.current?.focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [active, step]);

  async function goNext() {
    const valid = await trigger([...STEPS[step].fields]);
    if (!valid) {
      window.requestAnimationFrame(() => {
        const invalid = document.querySelector<HTMLElement>('[aria-invalid="true"]');
        invalid?.focus();
      });
      return;
    }
    setCompletedSteps((current) => Math.max(current, step + 1));
    setSubmitError(null);
    setDirection("forward");
    setStep((current) => current + 1);
  }

  function goBack() {
    setSubmitError(null);
    setDirection("back");
    setStep((current) => Math.max(0, current - 1));
  }

  async function onSubmit(values: AlumniFormValues) {
    setSubmitError(null);
    const requestKey = idempotencyKey || crypto.randomUUID();
    if (!idempotencyKey) {
      setIdempotencyKey(requestKey);
    }
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 25000);

    try {
      const response = await fetch("/api/alumni", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, idempotencyKey: requestKey }),
        signal: controller.signal,
      });

      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string; fieldErrors?: Record<string, string> }
        | null;

      if (!response.ok || !data?.ok) {
        if (data?.fieldErrors) {
          const firstField = Object.keys(data.fieldErrors)[0];
          for (const [field, message] of Object.entries(data.fieldErrors)) {
            setError(field as keyof AlumniFormValues, { type: "server", message });
          }
          const errorStep = firstField ? stepForField(firstField) : -1;
          if (errorStep >= 0) {
            setStep(errorStep);
          }
          if (firstField) {
            document.getElementById(firstField)?.focus();
          }
        }
        setSubmitError(
          data?.error ||
            "We couldn't save your details just now. Please try again in a moment.",
        );
        return;
      }

      onSuccess();
    } catch {
      setSubmitError(
        "The connection was interrupted. Your answers are still here — please try again.",
      );
    } finally {
      window.clearTimeout(timeout);
    }
  }

  function onInvalid(formErrors: typeof errors) {
    const firstError = Object.keys(formErrors)[0];
    if (!firstError) return;
    const errorStep = stepForField(firstError);
    if (errorStep >= 0) setStep(errorStep);
    document.getElementById(firstError)?.focus();
  }

  return (
    <form
      className="mx-auto w-full max-w-[680px] px-4 py-8 sm:px-6"
      onSubmit={handleSubmit(onSubmit, onInvalid)}
      noValidate
    >
      <div className="sticky top-[60px] z-20 -mx-4 bg-white px-4 pb-3 pt-2 sm:-mx-6 sm:px-6">
        <div className="mb-2 flex items-center justify-between gap-3 text-sm text-muted">
          <span>{STEPS[step].progressLabel}</span>
          <span>{progress}%</span>
        </div>
        <div
          className="h-1 overflow-hidden rounded-full bg-grey"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          aria-label="Survey progress"
        >
          <div
            className="h-full bg-olive transition-[width] duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <input type="hidden" {...register("idempotencyKey")} />
      <div className="hidden" aria-hidden="true">
        <label htmlFor="companyWebsite">Company website</label>
        <input id="companyWebsite" tabIndex={-1} autoComplete="off" {...register("honeypot")} />
      </div>

      <div
        key={step}
        className={`mt-6 sm:mt-8 ${direction === "forward" ? "survey-enter-forward" : "survey-enter-back"}`}
      >
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="font-display text-4xl font-bold uppercase leading-none tracking-tight text-ink outline-none sm:text-5xl"
        >
          {STEPS[step].title}
        </h1>
        <p className="mt-3 text-base leading-7 text-muted">{STEPS[step].description}</p>

        {step === 0 ? (
          <div className="mt-6 space-y-4 sm:mt-8 sm:space-y-5">
            <div>
              <label htmlFor="fullName" className="mb-1.5 block text-sm font-semibold text-ink">
                Full Name <span className="text-olive-deep">*</span>
              </label>
              <input
                id="fullName"
                autoComplete="name"
                placeholder="Your full name"
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={errors.fullName ? "fullName-error" : undefined}
                className={inputClass(Boolean(errors.fullName))}
                {...register("fullName")}
              />
              <FieldError id="fullName-error" message={errors.fullName?.message} />
            </div>

            <div>
              <label htmlFor="school" className="mb-1.5 block text-sm font-semibold text-ink">
                Which School Did You Attend Through Makomborero?{" "}
                <span className="text-olive-deep">*</span>
              </label>
              <input
                id="school"
                autoComplete="organization"
                aria-invalid={Boolean(errors.school)}
                aria-describedby={errors.school ? "school-error" : "school-helper"}
                className={inputClass(Boolean(errors.school))}
                {...register("school")}
              />
              <p id="school-helper" className="mt-1.5 text-sm text-muted">
                The school you attended on your Makomborero scholarship.
              </p>
              <FieldError id="school-error" message={errors.school?.message} />
            </div>

            <Controller
              control={control}
              name="graduationYear"
              render={({ field }) => (
                <Combobox
                  id="graduationYear"
                  label="Graduation Year"
                  value={field.value}
                  options={YEAR_OPTIONS}
                  required
                  placeholder="Select year"
                  helperText="The year you finished school through Makomborero, not university."
                  error={errors.graduationYear?.message}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
          </div>
        ) : null}

        {step === 1 ? (
          <div className="mt-6 space-y-4 sm:mt-8 sm:space-y-5">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-ink">
                Email Address <span className="text-olive-deep">*</span>
              </label>
              <input
                id="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "email-error" : "email-helper"}
                className={inputClass(Boolean(errors.email))}
                {...register("email")}
              />
              <p id="email-helper" className="mt-1.5 text-sm text-muted">
                The email address you check most often.
              </p>
              <FieldError id="email-error" message={errors.email?.message} />
            </div>

            <Controller
              control={control}
              name="phoneCountry"
              render={({ field: countryField }) => (
                <Controller
                  control={control}
                  name="phoneNumber"
                  render={({ field: phoneField }) => (
                    <PhoneField
                      countryIso={countryField.value}
                      phoneNumber={phoneField.value}
                      countryError={errors.phoneCountry?.message}
                      phoneError={errors.phoneNumber?.message}
                      onCountryChange={countryField.onChange}
                      onPhoneChange={phoneField.onChange}
                      onPhoneBlur={phoneField.onBlur}
                    />
                  )}
                />
              )}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Controller
                control={control}
                name="country"
                render={({ field }) => (
                  <Combobox
                    id="country"
                    label="Country"
                    value={field.value}
                    options={COUNTRY_OPTIONS}
                    required
                    placeholder="Search country"
                    autoComplete="country-name"
                    error={errors.country?.message}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                  />
                )}
              />
              <div>
                <label htmlFor="city" className="mb-1.5 block text-sm font-semibold text-ink">
                  City or Town <span className="text-olive-deep">*</span>
                </label>
                <input
                  id="city"
                  autoComplete="address-level2"
                  aria-invalid={Boolean(errors.city)}
                  aria-describedby={errors.city ? "city-error" : undefined}
                  className={inputClass(Boolean(errors.city))}
                  {...register("city")}
                />
                <FieldError id="city-error" message={errors.city?.message} />
              </div>
            </div>

            <div>
              <label htmlFor="currentActivity" className="mb-1.5 block text-sm font-semibold text-ink">
                What Are You Currently Up To? <span className="text-olive-deep">*</span>
              </label>
              <input
                id="currentActivity"
                placeholder="Studying Computer Science at university"
                aria-invalid={Boolean(errors.currentActivity)}
                aria-describedby={
                  errors.currentActivity ? "currentActivity-error" : "currentActivity-helper"
                }
                className={inputClass(Boolean(errors.currentActivity))}
                {...register("currentActivity")}
              />
              <p id="currentActivity-helper" className="mt-1.5 text-sm text-muted">
                For example, “Studying Computer Science at university” or “Working as a
                software engineer.”
              </p>
              <FieldError id="currentActivity-error" message={errors.currentActivity?.message} />
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="mt-6 space-y-5 sm:mt-8 sm:space-y-6">
            <div>
              <p id="platformInterest-label" className="text-sm font-semibold text-ink">
                Would You Join the Alumni Platform When It Launches?{" "}
                <span className="text-olive-deep">*</span>
              </p>
              <div
                className="mt-3 grid gap-2"
                role="radiogroup"
                aria-labelledby="platformInterest-label"
              >
                {PLATFORM_INTEREST_OPTIONS.map((option) => {
                  const selected = watched.platformInterest === option;
                  return (
                    <label
                      key={option}
                      className={`flex min-h-11 cursor-pointer items-center rounded-lg border px-3 py-2.5 text-sm font-medium ${
                        selected
                          ? "border-olive-deep bg-grey text-ink"
                          : "border-line bg-white text-ink hover:bg-grey"
                      }`}
                    >
                      <input
                        type="radio"
                        value={option}
                        className="mr-3 h-4 w-4 accent-olive-deep"
                        {...register("platformInterest")}
                      />
                      {option}
                    </label>
                  );
                })}
              </div>
              <FieldError id="platformInterest-error" message={errors.platformInterest?.message} />
            </div>

            <div>
              <p id="preferredFeatures-label" className="text-sm font-semibold text-ink">
                What Would You Most Like From the Platform?{" "}
                <span className="font-medium text-muted">(optional)</span>
              </p>
              <p className="mt-1 text-sm text-muted">Select all that apply.</p>
              <div className="mt-3 grid gap-2" role="group" aria-labelledby="preferredFeatures-label">
                {PLATFORM_FEATURE_OPTIONS.map((option) => (
                  <label
                    key={option}
                    className="flex min-h-11 cursor-pointer items-center rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-ink hover:bg-grey"
                  >
                    <input
                      type="checkbox"
                      value={option}
                      className="mr-3 h-4 w-4 accent-olive-deep"
                      {...register("preferredFeatures")}
                    />
                    {option}
                  </label>
                ))}
              </div>
              {showOther ? (
                <div className="mt-3">
                  <label htmlFor="otherSuggestion" className="mb-1.5 block text-sm font-semibold text-ink">
                    Your Suggestion
                  </label>
                  <input
                    id="otherSuggestion"
                    aria-invalid={Boolean(errors.otherSuggestion)}
                    className={inputClass(Boolean(errors.otherSuggestion))}
                    {...register("otherSuggestion")}
                  />
                  <FieldError
                    id="otherSuggestion-error"
                    message={errors.otherSuggestion?.message}
                  />
                </div>
              ) : null}
            </div>

            <div className="rounded-lg bg-grey p-4">
              <p className="text-sm leading-6 text-muted">
                Your details will only be used for the Makomborero Alumni Platform and
                related communications. We will never sell your information. You can
                request to update or delete your details at any time.
                {contactEmail ? (
                  <>
                    {" "}
                    Privacy inquiries:{" "}
                    <a
                      className="font-semibold text-olive-deep underline-offset-2 hover:underline"
                      href={`mailto:${contactEmail}`}
                    >
                      {contactEmail}
                    </a>
                    .
                  </>
                ) : null}
              </p>
              <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm leading-6 text-ink">
                <input
                  id="consent"
                  type="checkbox"
                  className="mt-1 h-4 w-4 shrink-0 accent-olive-deep"
                  aria-invalid={Boolean(errors.consent)}
                  {...register("consent")}
                />
                <span>
                  I agree that the Makomborero Alumni Platform team can store these
                  details and contact me about the platform.{" "}
                  <span className="text-olive-deep">*</span>
                </span>
              </label>
              <FieldError id="consent-error" message={errors.consent?.message} />
            </div>
          </div>
        ) : null}
      </div>

      {submitError ? (
        <p className="mt-5 rounded-lg bg-[#fdecea] px-3 py-3 text-sm text-danger" role="alert">
          {submitError}
        </p>
      ) : null}

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        {step > 0 ? (
          <button
            type="button"
            onClick={goBack}
            className="inline-flex h-[52px] items-center justify-center rounded-full border border-ink bg-white px-7 text-sm font-bold uppercase tracking-wide text-ink transition-colors hover:bg-grey"
          >
            Back
          </button>
        ) : (
          <span />
        )}
        {step < 2 ? (
          <button
            key="continue"
            type="button"
            onClick={goNext}
            className="inline-flex h-[52px] items-center justify-center rounded-full bg-olive-deep px-7 text-sm font-bold uppercase tracking-wide text-white transition-colors hover:bg-olive-deep-hover"
          >
            Continue →
          </button>
        ) : (
          <button
            key="submit"
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-[52px] items-center justify-center gap-2 rounded-full bg-olive-deep px-7 text-sm font-bold uppercase tracking-wide text-white transition-colors hover:bg-olive-deep-hover disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? (
              <>
                <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                Saving…
              </>
            ) : (
              "Submit Survey"
            )}
          </button>
        )}
      </div>
    </form>
  );
}
