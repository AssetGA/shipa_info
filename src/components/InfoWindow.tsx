import { BilingualPostBlock } from "@/components/BilingualPostBlock";
import type { Messages } from "@/lib/i18n/messages";
import type { Locale } from "@/lib/i18n/locale";
import type { PostBilingualView } from "@/lib/translate/post-view";

type Props = {
  views: PostBilingualView[];
  locale: Locale;
  messages: Pick<
    Messages,
    | "emptyPost"
    | "postLangRu"
    | "postLangKk"
    | "postStoredNote"
    | "translationFailed"
  >;
};

export function InfoWindow({ views, locale, messages }: Props) {
  if (views.length === 0) {
    return (
      <section className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-zinc-500">{messages.emptyPost}</p>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-sm sm:p-8">
      <p className="mb-4 text-xs text-zinc-500">{messages.postStoredNote}</p>
      <ul className="flex flex-col gap-6">
        {views.map((view) => (
          <li
            key={view.id}
            className="border-t border-zinc-100 pt-6 first:border-t-0 first:pt-0"
          >
            <BilingualPostBlock view={view} locale={locale} messages={messages} />
          </li>
        ))}
      </ul>
    </section>
  );
}
