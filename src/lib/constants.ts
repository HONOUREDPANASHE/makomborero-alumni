export const SITE_NAME = "Makomborero Alumni";
export const OFFICIAL_SITE_URL = "https://www.makomborero.info/";
export const CONSENT_VERSION = "2026-12-privacy-v1";
export const FIRST_GRADUATION_YEAR = 2011;

export const SHARE_MESSAGE =
  "Once a Mako, always a Mako! We're building a new Makomborero Alumni Platform to help alumni reconnect and grow together. Take this quick survey and help shape our community.";

export const HERO_IMAGE_PATH = "/hero.jpg";

export const PLATFORM_INTEREST_OPTIONS = [
  "Yes, count me in!",
  "Maybe, tell me more.",
  "Not right now.",
] as const;

export const PLATFORM_FEATURE_OPTIONS = [
  "Reconnecting with classmates and other alumni.",
  "Job, internship and study opportunities.",
  "Mentoring or being mentored.",
  "Alumni events and meetups.",
  "News from Makomborero and the alumni community.",
  "Giving back to Makomborero.",
  "Other",
] as const;

export const SHEET_HEADERS = [
  "Submission ID",
  "Submission timestamp",
  "Full name",
  "Makomborero school",
  "Graduation year",
  "Email address",
  "Phone number",
  "Country",
  "City or town",
  "Current activity",
  "Platform interest",
  "Preferred platform features",
  "Other suggestions",
  "Consent",
  "Consent version",
] as const;

export const FIELD_LIMITS = {
  fullName: 120,
  school: 160,
  email: 254,
  phone: 32,
  country: 80,
  city: 80,
  currentActivity: 200,
  otherSuggestion: 400,
  idempotencyKey: 80,
  honeypot: 200,
} as const;

export function getGraduationYears(currentYear = new Date().getFullYear()) {
  const years: number[] = [];
  for (let year = currentYear; year >= FIRST_GRADUATION_YEAR; year -= 1) {
    years.push(year);
  }
  return years;
}
