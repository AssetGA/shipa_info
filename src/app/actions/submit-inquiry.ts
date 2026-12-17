"use server";

import { getLocale } from "@/lib/i18n/locale";
import { getMessages } from "@/lib/i18n/messages";
import {
  cleanName,
  isValidEmail,
  isValidName,
  normalizePhone,
  notifyAdmins,
  saveInquiry,
  type Department,
} from "@/lib/forms";
import {
  allowRate,
  clientAddress,
  hasHumanCheck,
  hasValidFormToken,
  isHoneypotTripped,
} from "@/lib/bot-guard";

export type FormState = { ok: true } | { ok: false; error: string } | null;

export async function submitInquiry(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const t = getMessages(await getLocale());

  if (isHoneypotTripped(formData)) {
    return { ok: true };
  }
  if (!hasValidFormToken(formData) || !hasHumanCheck(formData)) {
    return { ok: false, error: t.botFailed };
  }
  if (!(await allowRate(`inquiry:${await clientAddress()}`, 8, 60 * 60 * 1000))) {
    return { ok: false, error: t.botRate };
  }

  const department = String(formData.get("department") ?? "");
  if (department !== "accounting" && department !== "hr") {
    return { ok: false, error: t.formDepartmentRequired };
  }

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!isValidEmail(email)) {
    return { ok: false, error: t.formEmailInvalid };
  }

  const phone = normalizePhone(String(formData.get("phone") ?? ""));
  if (String(formData.get("phone") ?? "").trim() && !phone) {
    return { ok: false, error: t.formPhoneInvalid };
  }

  const lastName = cleanName(String(formData.get("lastName") ?? ""));
  const firstName = cleanName(String(formData.get("firstName") ?? ""));
  const middleName = cleanName(String(formData.get("middleName") ?? ""));
  const message = String(formData.get("message") ?? "").trim();

  if (![lastName, firstName, middleName].every(isValidName)) {
    return { ok: false, error: t.formNameInvalid };
  }
  if (message.length < 10 || message.length > 2000) {
    return { ok: false, error: t.formMessageInvalid };
  }

  const dept = department as Department;

  try {
    await saveInquiry({
      department: dept,
      lastName,
      firstName,
      middleName,
      email,
      ...(phone ? { phone } : {}),
      message,
    });
  } catch {
    return { ok: false, error: t.formSaveError };
  }

  const deptLabel =
    dept === "accounting" ? t.deptAccounting : t.deptHr;
  try {
    await notifyAdmins(
      [
        "Новое обращение",
        `Куда: ${deptLabel}`,
        `ФИО: ${lastName} ${firstName} ${middleName}`,
        `Почта: ${email}`,
        ...(phone ? [`Телефон: ${phone}`] : []),
        "",
        message,
      ].join("\n"),
    );
  } catch {
    // Заявка уже сохранена. Доставка в Telegram не блокирует ответ сотруднику.
  }

  return { ok: true };
}
