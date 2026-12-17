import Link from "next/link";
import { connection } from "next/server";
import { ContactForm } from "@/components/ContactForm";
import { SiteHeader } from "@/components/SiteHeader";
import { createFormToken } from "@/lib/bot-guard";
import { getMessages } from "@/lib/i18n/messages";
import { getLocale } from "@/lib/i18n/locale";

export const instant = false;

export default async function ContactPage({
  searchParams,
}: PageProps<"/contact">) {
  await connection();
  const locale = await getLocale();
  const t = getMessages(locale);
  const query = await searchParams;
  const department = query.department === "hr" ? "hr" : "accounting";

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
          {t.contactTitle}
        </h1>
        <p className="mt-2 text-zinc-600">{t.contactSubtitle}</p>
        <div className="mt-8">
          <ContactForm
            labels={t}
            formToken={createFormToken()}
            defaultDepartment={department}
          />
        </div>
      </main>
    </>
  );
}
