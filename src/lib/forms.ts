import { getDb, INQUIRIES_COLLECTION, PAYSLIP_REQUESTS_COLLECTION } from "./mongodb";

export type Department = "accounting" | "hr";

export type InquiryInput = {
  department: Department;
  lastName: string;
  firstName: string;
  middleName: string;
  email: string;
  phone?: string;
  message: string;
};

export type PayslipInput = {
  lastName: string;
  firstName: string;
  middleName: string;
  email: string;
};

const NAME = /^[\p{L}][\p{L}\s.'-]{0,79}$/u;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function cleanName(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

export function isValidName(value: string): boolean {
  return NAME.test(value);
}

export function isValidEmail(value: string): boolean {
  return value.length <= 200 && EMAIL.test(value);
}

export function normalizePhone(value: string): string | null {
  const compact = value.trim().replace(/[\s().-]/g, "");
  if (!compact) return null;
  if (!/^\+?\d{10,15}$/.test(compact)) return null;
  return compact;
}

export async function saveInquiry(input: InquiryInput) {
  const db = await getDb();
  const now = new Date();
  await db.collection(INQUIRIES_COLLECTION).insertOne({
    ...input,
    createdAt: now,
  });
}

export async function savePayslipRequest(input: PayslipInput) {
  const db = await getDb();
  const now = new Date();
  await db.collection(PAYSLIP_REQUESTS_COLLECTION).insertOne({
    ...input,
    createdAt: now,
  });
}

export async function notifyAdmins(text: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const ids = (process.env.TELEGRAM_ADMIN_IDS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  if (!token || ids.length === 0) return;

  await Promise.all(
    ids.map(async (chatId) => {
      const res = await fetch(
        `https://api.telegram.org/bot${token}/sendMessage`,
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            chat_id: chatId,
            text,
          }),
        },
      );
      if (!res.ok) {
        throw new Error(`Telegram notify failed: ${res.status}`);
      }
    }),
  );
}
