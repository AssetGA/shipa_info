import { createHmac, timingSafeEqual } from "crypto";
import { headers } from "next/headers";
import { getDb } from "@/lib/mongodb";

const MIN_AGE_MS = 2_000;
const MAX_AGE_MS = 30 * 60 * 1000;
const RATE_COLLECTION = "rate_limits";

function secret(): string {
  return (
    process.env.EMAIL_CODE_SECRET ||
    process.env.SMTP_PASSWORD ||
    "shipa-info-form"
  );
}

export function createFormToken(): string {
  const issuedAt = Date.now().toString();
  const signature = createHmac("sha256", secret()).update(issuedAt).digest("hex");
  return `${issuedAt}.${signature}`;
}

export function isHoneypotTripped(formData: FormData): boolean {
  return String(formData.get("company") ?? "").trim().length > 0;
}

export function hasValidFormToken(formData: FormData): boolean {
  const token = String(formData.get("formToken") ?? "");
  const [issuedAt, signature] = token.split(".");
  if (!issuedAt || !signature || !/^\d+$/.test(issuedAt)) return false;

  const expected = createHmac("sha256", secret()).update(issuedAt).digest("hex");
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return false;

  const age = Date.now() - Number(issuedAt);
  return age >= MIN_AGE_MS && age <= MAX_AGE_MS;
}

export function hasHumanCheck(formData: FormData): boolean {
  return formData.get("human") === "yes";
}

export async function clientAddress(): Promise<string> {
  const headerStore = await headers();
  const forwarded = headerStore.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || headerStore.get("x-real-ip") || "local";
}

export async function allowRate(key: string, limit: number, windowMs: number) {
  const db = await getDb();
  const col = db.collection<{ key: string; at: Date }>(RATE_COLLECTION);
  const since = new Date(Date.now() - windowMs);
  await col.deleteMany({ key, at: { $lt: since } });
  const count = await col.countDocuments({ key, at: { $gte: since } });
  if (count >= limit) return false;
  await col.insertOne({ key, at: new Date() });
  return true;
}
