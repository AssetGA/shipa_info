import Link from "next/link";
import { connection } from "next/server";
import { PayslipForm } from "@/components/PayslipForm";
import { SiteHeader } from "@/components/SiteHeader";
import { getMessages } from "@/lib/i18n/messages";
import { createFormToken } from "@/lib/bot-guard";
import { getLocale } from "@/lib/i18n/locale";

export const instant = false;

export default async function PayslipPage() {
  await connection();
  const locale = await getLocale();
  const t = getMessages(locale);

  return (
    <>
      <SiteHeader locale={locale} messages={t} />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <Link
          href="/"
          className="text-sm font-medium text-sky-700 hover:text-sky-800"
        >
          {t.backHome}
        </Link>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl">
          {t.payslipTitle}
        </h1>
        <p className="mt-2 text-zinc-600">{t.payslipSubtitle}</p>
        <div className="mt-8">
          <PayslipForm labels={t} formToken={createFormToken()} />
        </div>
      </main>
    </>
  );
}
