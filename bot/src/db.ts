import { MongoClient, ObjectId, type Collection } from "mongodb";

export interface InfoPostDoc {
  _id?: ObjectId;
  title: string;
  content: string;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
  source: "telegram";
  telegramMessageId?: number;
  telegramChatId?: number;
  telegramUserId?: number;
}

const dbName = process.env.MONGODB_DB_NAME ?? "shipa_info";
export const POSTS_COLLECTION = "posts";
export const ADVANCE_VIDEOS_COLLECTION = "advance_videos";

export type AdvanceVideoKind = "howto" | "reaction";

export interface AdvanceVideoDoc {
  _id?: ObjectId;
  youtubeId: string;
  title: string;
  kind: AdvanceVideoKind;
  createdAt: Date;
  telegramUserId?: number;
}

let client: MongoClient | null = null;

export async function getPostsCollection(): Promise<Collection<InfoPostDoc>> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not set");
  }
  if (!client) {
    client = new MongoClient(uri);
    await client.connect();
  }
  return client.db(dbName).collection<InfoPostDoc>(POSTS_COLLECTION);
}

export async function getVideosCollection(): Promise<
  Collection<AdvanceVideoDoc>
> {
  if (!client) {
    await getPostsCollection();
  }
  if (!client) {
    throw new Error("MongoDB client is not connected");
  }
  return client
    .db(dbName)
    .collection<AdvanceVideoDoc>(ADVANCE_VIDEOS_COLLECTION);
}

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

const HOWTO_WORDS = new Set([
  "howto",
  "how",
  "use",
  "инструкция",
  "использование",
  "как",
]);
const REACTION_WORDS = new Set([
  "reaction",
  "reactions",
  "отзыв",
  "отзывы",
  "реакция",
  "реакции",
]);

export function parseVideoKind(word: string): AdvanceVideoKind | null {
  const value = word.trim().toLowerCase();
  if (HOWTO_WORDS.has(value)) return "howto";
  if (REACTION_WORDS.has(value)) return "reaction";
  return null;
}

export function parseTitleAndContent(text: string): {
  title: string;
  content: string;
} {
  const trimmed = text.trim();
  const lines = trimmed.split("\n");
  const first = lines[0]?.trim() ?? "Без названия";
  const rest = lines.slice(1).join("\n").trim();

  if (rest.length > 0) {
    return {
      title: first.slice(0, 200),
      content: rest,
    };
  }

  const title =
    first.length > 80 ? `${first.slice(0, 77)}…` : first || "Обновление";
  return { title, content: trimmed };
}
