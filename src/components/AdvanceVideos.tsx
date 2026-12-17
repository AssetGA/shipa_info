import type { AdvanceVideo, AdvanceVideoKind } from "@/lib/advance/videos";
import { getAdvanceUi } from "@/lib/advance/slides";
import type { Locale } from "@/lib/i18n/locale";

type Props = {
  locale: Locale;
  videos: AdvanceVideo[];
};

function VideoCard({
  youtubeId,
  title,
}: {
  youtubeId: string;
  title: string;
}) {
  return (
    <figure className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
      <div className="aspect-video w-full bg-zinc-900">
        <iframe
          title={title}
          src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}`}
          className="h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
      <figcaption className="px-4 py-3 text-sm font-medium text-zinc-800">
        {title}
      </figcaption>
    </figure>
  );
}

export function AdvanceVideos({ locale, videos }: Props) {
  const ui = getAdvanceUi(locale);
  const sections: { kind: AdvanceVideoKind; title: string }[] = [
    { kind: "howto", title: ui.videosHow },
    { kind: "reaction", title: ui.videosReactions },
  ];

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-6 sm:px-6">
      <div>
        <h2 className="text-xl font-semibold text-zinc-900 sm:text-2xl">
          {ui.videosTitle}
        </h2>
        <p className="mt-2 text-zinc-600">{ui.videosIntro}</p>
      </div>

      {sections.map((section) => {
        const items = videos.filter((video) => video.kind === section.kind);
        return (
          <section key={section.kind} className="flex flex-col gap-4">
            <h3 className="text-lg font-semibold text-zinc-900">{section.title}</h3>
            {items.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-zinc-300 bg-white p-5 text-sm text-zinc-500">
                {ui.videosEmpty}
              </p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {items.map((video) => (
                  <VideoCard
                    key={video.id}
                    youtubeId={video.youtubeId}
                    title={video.title}
                  />
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
