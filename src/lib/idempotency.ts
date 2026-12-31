type IdempotencyRecord = {
  status: "pending" | "complete";
  expiresAt: number;
};

const TTL_MS = 24 * 60 * 60 * 1000;
const records = new Map<string, IdempotencyRecord>();

function prune(now: number) {
  for (const [key, record] of records) {
    if (record.expiresAt <= now) {
      records.delete(key);
    }
  }
}

export function beginIdempotentRequest(key: string) {
  const now = Date.now();
  prune(now);

  const existing = records.get(key);
  if (existing && existing.expiresAt > now) {
    return existing.status;
  }

  records.set(key, { status: "pending", expiresAt: now + TTL_MS });
  return "started" as const;
}

export function completeIdempotentRequest(key: string) {
  records.set(key, { status: "complete", expiresAt: Date.now() + TTL_MS });
}

export function failIdempotentRequest(key: string) {
  records.delete(key);
}
