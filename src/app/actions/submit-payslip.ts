"use server";

import { getLocale } from "@/lib/i18n/locale";
import { getMessages } from "@/lib/i18n/messages";
import {
  cleanName,
  isValidEmail,
  isValidName,
  notifyAdmins,
  savePayslipRequest,
} from "@/lib/forms";
import {
  allowRate,
  clientAddress,
  hasHumanCheck,
  hasValidFormToken,
  isHoneypotTripped,
} from "@/lib/bot-guard";
import type { FormState } from "./submit-inquiry";

export async function submitPayslip(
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
  if (!(await allowRate(`payslip:${await clientAddress()}`, 8, 60 * 60 * 1000))) {
    return { ok: false, error: t.botRate };
  }

  const lastName = cleanName(String(formData.get("lastName") ?? ""));
  const firstName = cleanName(String(formData.get("firstName") ?? ""));
  const middleName = cleanName(String(formData.get("middleName") ?? ""));
  const email = String(formData.get("email") ?? "").trim().toLowerCase();

  if (![lastName, firstName, middleName].every(isValidName)) {
    return { ok: false, error: t.formNameInvalid };
  }
  if (!isValidEmail(email)) {
    return { ok: false, error: t.formEmailInvalid };
  }

  try {
    await savePayslipRequest({ lastName, firstName, middleName, email });
  } catch {
    return { ok: false, error: t.formSaveError };
  }

  try {
    await notifyAdmins(
      [
        "Заявка на квитки по зарплате",
        `ФИО: ${lastName} ${firstName} ${middleName}`,
        `Почта: ${email}`,
      ].join("\n"),
    );
  } catch {
    // Заявка уже в базе.
  }

  return { ok: true };
}
