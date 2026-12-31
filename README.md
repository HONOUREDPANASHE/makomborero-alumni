# Makomborero Alumni — Pre-launch website

A mobile-first pre-launch website for the upcoming Makomborero Alumni Platform. Alumni can learn about the initiative and share their details in about two minutes. Completed submissions are saved to Google Sheets through a secure server-side API.

This is **not** the full alumni platform. Unfinished platform features are described as future aims only.

## Install dependencies

```bash
npm install
```

## Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The page will load without Google credentials, but form submissions will not succeed until Google Sheets is configured. The site will not pretend that a production submission succeeded.

## Configure a Google Cloud service account

1. Open [Google Cloud Console](https://console.cloud.google.com/).
2. Create or select a project for the alumni registration form.
3. Go to **IAM & Admin → Service Accounts**.
4. Create a service account, for example `makomborero-alumni-form`.
5. Open the service account, then **Keys → Add key → Create new key → JSON**.
6. Keep the downloaded JSON file private. Do not commit it to Git.

From the JSON file you will need:

- `client_email` → `GOOGLE_SERVICE_ACCOUNT_EMAIL`
- `private_key` → `GOOGLE_PRIVATE_KEY`

## Enable the Google Sheets API

1. In the same Google Cloud project, open **APIs & Services → Library**.
2. Search for **Google Sheets API**.
3. Click **Enable**.

## Create and share the spreadsheet

1. Create a Google Sheet named **Makomborero Alumni Registration**.
2. Rename the first worksheet to **Alumni Responses**.
3. Copy the spreadsheet ID from the URL:

   `https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit`

4. Share the spreadsheet with the service account email.
5. Give the service account **Editor** access so it can append rows.
6. Do not make the spreadsheet public.

If the worksheet is empty, the first successful submission writes the header row. Existing headers and responses are left unchanged.

If a sheet is already in use, keep the existing data and point the app at that spreadsheet. Do not overwrite alumni responses without authorization.

### Spreadsheet columns

| Column | Field |
| --- | --- |
| A | Submission ID |
| B | Submission timestamp |
| C | Full name |
| D | Makomborero school |
| E | Graduation year |
| F | Email address |
| G | Phone number |
| H | Country |
| I | City or town |
| J | Current activity |
| K | Platform interest |
| L | Preferred platform features |
| M | Other suggestions |
| N | Consent |
| O | Consent version |

Phone numbers are stored in international E.164 format, for example `+263771234567`. Values that could be interpreted as spreadsheet formulas are stored as literal text.

## Configure environment variables

Copy the example file and fill in real values:

```bash
cp .env.example .env.local
```

| Variable | Purpose |
| --- | --- |
| `GOOGLE_SHEETS_SPREADSHEET_ID` | ID of the registration spreadsheet |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | Service account email |
| `GOOGLE_PRIVATE_KEY` | Service account private key, with `\n` line breaks |
| `GOOGLE_SHEETS_TAB_NAME` | Worksheet name, usually `Alumni Responses` |
| `ALUMNI_CONTACT_EMAIL` | Contact email shown for privacy inquiries |

`ALUMNI_CONTACT_EMAIL` is optional. Leave it blank until a real alumni contact address is confirmed. The website will not invent an official email address.

Keep `.env.local` and any credential JSON files out of Git.

For local testing, use a separate test spreadsheet or a worksheet such as `Alumni Responses Test`, and set `GOOGLE_SHEETS_TAB_NAME` to that worksheet.

## Deploy to Vercel

1. Push the project to a Git repository.
2. Import the repository in [Vercel](https://vercel.com/).
3. Add the same environment variables from `.env.example` in the Vercel project settings.
4. Deploy.

The form posts to `POST /api/alumni`. Google credentials stay on the server and are never sent to the browser.

## Customize questions, colors, text and logo

- Page copy, form questions and option lists: `src/lib/constants.ts`, `src/components/Hero.tsx`, `src/components/AlumniForm.tsx`, `src/components/PlatformIntro.tsx`
- Colors and typography: `src/app/globals.css` and `src/app/layout.tsx`
- Shared validation: `src/lib/schema.ts`
- Logo: this repository does not include an authorized Makomborero logo file. The header currently uses a wordmark. If an approved logo is provided, add it as `public/makomborero-logo.png` and update `src/components/BrandMark.tsx`, preserving the original proportions.
- Hero photograph: replace `public/hero.jpg` with an approved Makomborero community photograph. The current file is a temporary placeholder.
- School field: no verified partner-school list was present in the project files, so the form uses a text input rather than invented school names.

## Test the end-to-end submission workflow

1. Configure a **test** spreadsheet and `.env.local`.
2. Run `npm run dev`.
3. Submit the form with synthetic details, for example:
   - Name: `Test Alumni`
   - School: `Example High School`
   - Graduation year: `2018`
   - Email: `test.alumni@example.com`
   - Phone: `0771234567` with Zimbabwe selected, or an international number such as `+44 7700 900123`
   - Country and city
   - Current activity
   - Platform interest, including **Not right now**
   - Optional features, including **Other** with a custom suggestion
   - Consent checked
4. Confirm that a new row appears in the test worksheet.
5. Also check:
   - Missing required fields show inline errors
   - Invalid email addresses are rejected
   - Submitting without consent is blocked
   - Repeated clicks do not create duplicate rows
   - A missing or invalid Google Sheets configuration returns a friendly error and does not report success
   - Keyboard navigation can reach every field and the submit button
   - The layout works on a phone-sized viewport and a desktop viewport

Do not use real alumni personal information for testing.

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
```
