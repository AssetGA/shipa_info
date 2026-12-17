import { ObjectId } from "mongodb";
import { ADVANCE_VIDEOS_COLLECTION, getDb } from "@/lib/mongodb";

export type AdvanceVideoKind = "howto" | "reaction";

export type AdvanceVideo = {
  id: string;
  youtubeId: string;
  title: string;
  kind: AdvanceVideoKind;
};

type AdvanceVideoDoc = {
  _id: ObjectId;
  youtubeId: string;
  title: string;
  kind: AdvanceVideoKind;
  createdAt: Date;
};

export function parseYoutubeId(input: string): string | null {
  const text = input.trim();
  const patterns = [
    /youtu\.be\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/(?:embed|shorts|live|v)\/([A-Za-z0-9_-]{11})/,
    /[?&]v=([A-Za-z0-9_-]{11})/,
  ];
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match?.[1]) return match[1];
  }
  if (/^[A-Za-z0-9_-]{11}$/.test(text)) return text;
  return null;
}

export async function getAdvanceVideos(): Promise<AdvanceVideo[]> {
  const db = await getDb();
  const docs = await db
    .collection<AdvanceVideoDoc>(ADVANCE_VIDEOS_COLLECTION)
    .find({})
    .sort({ createdAt: 1 })
    .toArray();

  return docs.map((doc) => ({
    id: doc._id.toString(),
    youtubeId: doc.youtubeId,
    title: doc.title,
    kind: doc.kind,
  }));
}
