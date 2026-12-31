import { JWT } from "google-auth-library";
import { CONSENT_VERSION, SHEET_HEADERS } from "./constants";
import { getCountryByIso, getCountryByName } from "./countries";
import { getSheetsConfig } from "./config";
import { normalizePhoneNumber } from "./phone";
import type { AlumniFormParsed } from "./schema";
import { toSheetLiteral } from "./sanitize";

export class SheetsNotConfiguredError extends Error {
  constructor() {
    super("Google Sheets is not configured.");
    this.name = "SheetsNotConfiguredError";
  }
}

export class SheetsWriteError extends Error {
  constructor() {
    super("Unable to save the submission.");
    this.name = "SheetsWriteError";
  }
}

function getAuthClient() {
  const config = getSheetsConfig();
  if (!config) {
    throw new SheetsNotConfiguredError();
  }

  return {
    config,
    client: new JWT({
      email: config.clientEmail,
      key: config.privateKey,
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    }),
  };
}

async function sheetsFetch(path: string, init?: RequestInit) {
  const { client } = getAuthClient();
  const token = await client.getAccessToken();
  if (!token.token) {
    throw new SheetsWriteError();
  }

  const response = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token.token}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    throw new SheetsWriteError();
  }

  return response;
}

function encodeRange(tabName: string, range: string) {
  return encodeURIComponent(`${tabName}!${range}`);
}

async function ensureHeaders() {
  const config = getSheetsConfig();
  if (!config) throw new SheetsNotConfiguredError();

  const response = await sheetsFetch(
    `${config.spreadsheetId}/values/${encodeRange(config.tabName, "A1:O1")}`,
  );
  const data = (await response.json()) as { values?: string[][] };
  const firstRow = data.values?.[0] ?? [];
  const hasContent = firstRow.some((cell) => String(cell).trim().length > 0);

  if (hasContent) {
    return;
  }

  await sheetsFetch(
    `${config.spreadsheetId}/values/${encodeRange(config.tabName, "A1:O1")}?valueInputOption=RAW`,
    {
      method: "PUT",
      body: JSON.stringify({ values: [SHEET_HEADERS] }),
    },
  );
}

export function buildSheetRow(
  submissionId: string,
  timestamp: string,
  values: AlumniFormParsed,
) {
  const phone = normalizePhoneNumber(values.phoneNumber, values.phoneCountry);
  if (!phone) {
    throw new SheetsWriteError();
  }

  const country =
    getCountryByName(values.country)?.name ??
    getCountryByIso(values.country)?.name ??
    values.country;

  const features: string[] = values.preferredFeatures.filter((feature) => feature !== "Other");
  if (values.preferredFeatures.includes("Other")) {
    features.push("Other");
  }

  return [
    toSheetLiteral(submissionId),
    toSheetLiteral(timestamp),
    toSheetLiteral(values.fullName),
    toSheetLiteral(values.school),
    toSheetLiteral(values.graduationYear),
    toSheetLiteral(values.email),
    toSheetLiteral(phone.e164),
    toSheetLiteral(country),
    toSheetLiteral(values.city),
    toSheetLiteral(values.currentActivity),
    toSheetLiteral(values.platformInterest),
    toSheetLiteral(features.join("; ")),
    toSheetLiteral(values.otherSuggestion),
    "Yes",
    CONSENT_VERSION,
  ];
}

export async function appendAlumniRow(row: string[]) {
  const config = getSheetsConfig();
  if (!config) throw new SheetsNotConfiguredError();

  await ensureHeaders();

  await sheetsFetch(
    `${config.spreadsheetId}/values/${encodeRange(config.tabName, "A:O")}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
    {
      method: "POST",
      body: JSON.stringify({ values: [row] }),
    },
  );
}
