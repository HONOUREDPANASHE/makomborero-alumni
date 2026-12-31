import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { getSheetsConfig } from "@/lib/config";
import {
  beginIdempotentRequest,
  completeIdempotentRequest,
  failIdempotentRequest,
} from "@/lib/idempotency";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { parseAlumniSubmission, sanitizeIncomingPayload } from "@/lib/schema";
import {
  appendAlumniRow,
  buildSheetRow,
  SheetsNotConfiguredError,
  SheetsWriteError,
} from "@/lib/sheets";

const FRIENDLY_SAVE_ERROR =
  "We couldn't save your details just now. Please try again in a moment.";
const FRIENDLY_CONFIG_ERROR =
  "The registration form is not quite ready yet. Please try again later.";
const FRIENDLY_RATE_ERROR =
  "Too many attempts were made. Please wait a few minutes and try again.";

function jsonError(message: string, status: number, extra?: Record<string, unknown>) {
  return NextResponse.json({ ok: false, error: message, ...extra }, { status });
}

export async function GET() {
  return jsonError("This endpoint only accepts form submissions.", 405);
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(ip);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: FRIENDLY_RATE_ERROR },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonError("Please check the form and try again.", 400);
  }

  if (!payload || typeof payload !== "object") {
    return jsonError("Please check the form and try again.", 400);
  }

  const sanitized = sanitizeIncomingPayload(payload as Record<string, unknown>);

  if (sanitized.honeypot) {
    return NextResponse.json({ ok: true });
  }

  const parsed = parseAlumniSubmission(sanitized);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (typeof field === "string" && !fieldErrors[field]) {
        fieldErrors[field] = issue.message;
      }
    }
    return jsonError("Please check the highlighted fields and try again.", 400, {
      fieldErrors,
    });
  }

  if (!getSheetsConfig()) {
    console.error("Alumni submission rejected: Google Sheets is not configured.");
    return jsonError(FRIENDLY_CONFIG_ERROR, 503);
  }

  const idempotencyKey = parsed.data.idempotencyKey;
  const idempotencyState = beginIdempotentRequest(idempotencyKey);
  if (idempotencyState === "complete") {
    return NextResponse.json({ ok: true, duplicate: true });
  }
  if (idempotencyState === "pending") {
    return jsonError("Your details are already being saved. Please wait a moment.", 409);
  }

  try {
    const submissionId = randomUUID();
    const timestamp = new Date().toISOString();
    const row = buildSheetRow(submissionId, timestamp, parsed.data);
    await appendAlumniRow(row);
    completeIdempotentRequest(idempotencyKey);
    return NextResponse.json({ ok: true });
  } catch (error) {
    failIdempotentRequest(idempotencyKey);
    if (error instanceof SheetsNotConfiguredError) {
      console.error("Alumni submission failed: Google Sheets is not configured.");
      return jsonError(FRIENDLY_CONFIG_ERROR, 503);
    }
    if (error instanceof SheetsWriteError) {
      console.error("Alumni submission failed: spreadsheet write error.");
      return jsonError(FRIENDLY_SAVE_ERROR, 502);
    }
    console.error("Alumni submission failed: unexpected server error.");
    return jsonError(FRIENDLY_SAVE_ERROR, 500);
  }
}
