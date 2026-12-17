import Link from "next/link";
import { connection } from "next/server";
import { AdvanceNavLink } from "@/components/AdvanceNavLink";
import { DepartmentLinks } from "@/components/DepartmentLinks";
import { InfoWindow } from "@/components/InfoWindow";
import { RefreshButton } from "@/components/RefreshButton";
import { SiteHeader } from "@/components/SiteHeader";
import { getMessages } from "@/lib/i18n/messages";
import { getLocale } from "@/lib/i18n/locale";
import { getPublishedPosts } from "@/lib/posts";
import { buildPostsBilingualViews } from "@/lib/translate/post-view";

export const instant = false;

export default async function Home() {
  await connection();
  const locale = await getLocale();
  const t = getMessages(locale);

  let views: Awaited<ReturnType<typeof buildPostsBilingualViews>> = [];
  let loadError = false;

  try {
    const posts = await getPublishedPosts(3);
    views = await buildPostsBilingualViews(posts);
  } catch {
    loadError = true;
  }

  return (
    <>
      <SiteHeader
        locale={locale}
        messages={t}
        brandExtra={<AdvanceNavLink locale={locale} />}
      />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-6 sm:px-6 sm:py-8">
        <div className="grid grid-cols-4 gap-2">
          <DepartmentLinks
            labels={t}
            className="flex min-h-9 items-center justify-center rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-center text-xs font-medium leading-tight text-zinc-900 transition hover:bg-zinc-100"
          />
          <Link
            href="/payslip"
            className="flex min-h-9 items-center justify-center rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-center text-xs font-medium leading-tight text-zinc-900 transition hover:bg-zinc-100"
          >
            {t.openPayslip}
          </Link>
          <Link
            href="/advance?view=videos"
            className="flex min-h-9 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 px-2 py-1.5 text-center text-xs font-medium leading-tight text-sky-900 transition hover:bg-sky-100"
          >
            {t.openAdvanceVideos}
          </Link>
        </div>

        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl">
            {t.homeTitle}
          </h1>
          <p className="mt-2 text-zinc-600">{t.homeSubtitle}</p>
        </div>

        {loadError ? (
          <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-900">
            {t.loadError}
          </section>
        ) : (
          <InfoWindow views={views} locale={locale} messages={t} />
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <RefreshButton label={t.refresh} loadingLabel={t.refreshing} />
          <Link
            href="/list"
            className="inline-flex h-12 items-center justify-center rounded-xl bg-zinc-900 px-6 text-sm font-medium text-white transition hover:bg-zinc-800"
          >
            {t.viewAllList}
          </Link>
        </div>
      </main>
      <footer className="mt-auto border-t border-white/70 bg-white/55 py-6 text-center text-sm text-zinc-500 backdrop-blur">
        alma-le.com
      </footer>
    </>
  );
}
