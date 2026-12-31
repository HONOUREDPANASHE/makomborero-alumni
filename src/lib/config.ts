export function getContactEmail() {
  const email = process.env.ALUMNI_CONTACT_EMAIL?.trim();
  return email || null;
}

export function getSheetsConfig() {
  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID?.trim();
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim();
  const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n").trim();
  const tabName = process.env.GOOGLE_SHEETS_TAB_NAME?.trim() || "Alumni Responses";

  if (!spreadsheetId || !clientEmail || !privateKey) {
    return null;
  }

  return { spreadsheetId, clientEmail, privateKey, tabName };
}

export function getSiteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
}
