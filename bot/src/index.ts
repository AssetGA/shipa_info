import { config as loadEnv } from "dotenv";
import { resolve } from "path";

loadEnv({ path: resolve(import.meta.dirname, "../../.env") });
loadEnv();
import { Telegraf } from "telegraf";
import { ObjectId } from "mongodb";
import {
  getPostsCollection,
  getVideosCollection,
  parseTitleAndContent,
  parseVideoKind,
  parseYoutubeId,
  type AdvanceVideoDoc,
  type InfoPostDoc,
} from "./db.js";

const token = process.env.TELEGRAM_BOT_TOKEN;
if (!token) {
  throw new Error("TELEGRAM_BOT_TOKEN is not set");
}

const adminIds = new Set(
  (process.env.TELEGRAM_ADMIN_IDS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map(Number)
    .filter((n) => !Number.isNaN(n))
);

if (adminIds.size === 0) {
  throw new Error("TELEGRAM_ADMIN_IDS must list at least one Telegram user id");
}

function isAdmin(userId: number | undefined): boolean {
  return userId !== undefined && adminIds.has(userId);
}

const bot = new Telegraf(token);

bot.start(async (ctx) => {
  if (!isAdmin(ctx.from?.id)) {
    await ctx.reply("Бот только для администраторов.");
    return;
  }
  await ctx.reply(
    [
      "Shipa Info — публикация материалов",
      "",
      "• Отправьте текст: первая строка — заголовок, остальное — содержание.",
      "• Если одна строка — она станет и заголовком, и текстом.",
      "• Запись сохраняется как черновик.",
      "",
      "/publish — опубликовать последний черновик",
      "/publish <id> — опубликовать по id",
      "Ответьте /publish на сообщение бота с черновиком",
      "/drafts — список черновиков",
      "/video howto <ссылка> [название] — ролик «как пользоваться»",
      "/video reaction <ссылка> [название] — ролик с реакцией",
      "/video list — список роликов",
      "/video del <id> — убрать ролик",
      "/help — эта справка",
    ].join("\n")
  );
});

bot.command("help", async (ctx) => {
  if (!isAdmin(ctx.from?.id)) return;
  await ctx.reply("Используйте /start для инструкции.");
});

function kindLabel(kind: AdvanceVideoDoc["kind"]): string {
  return kind === "howto" ? "как пользоваться" : "реакция";
}

bot.command("video", async (ctx) => {
  if (!isAdmin(ctx.from?.id)) return;

  const text = "text" in ctx.message ? ctx.message.text : "";
  const args = text.replace(/^\/video(?:@\S+)?/i, "").trim();
  const [head, ...rest] = args.split(/\s+/).filter(Boolean);
  const action = (head ?? "list").toLowerCase();
  const col = await getVideosCollection();

  if (action === "list" || action === "список") {
    const videos = await col.find({}).sort({ createdAt: 1 }).limit(30).toArray();
    if (videos.length === 0) {
      await ctx.reply(
        "Роликов нет.\n/video howto <ссылка> [название]\n/video reaction <ссылка> [название]",
      );
      return;
    }
    const lines = videos.map(
      (video) =>
        `• ${video._id?.toString()} — ${kindLabel(video.kind)} — ${video.title}\n  https://youtu.be/${video.youtubeId}`,
    );
    await ctx.reply(["Ролики на сайте:", ...lines].join("\n"));
    return;
  }

  if (action === "del" || action === "delete" || action === "удалить") {
    const id = rest[0] ?? "";
    if (!ObjectId.isValid(id)) {
      await ctx.reply("Укажите id из /video list.");
      return;
    }
    const deleted = await col.deleteOne({ _id: new ObjectId(id) });
    await ctx.reply(
      deleted.deletedCount === 1 ? "Ролик убран с сайта." : "Ролик не найден.",
    );
    return;
  }

  const kind = parseVideoKind(action);
  if (!kind) {
    await ctx.reply(
      [
        "Формат:",
        "/video howto https://youtu.be/xxxxxxxxxxx Название",
        "/video reaction https://youtu.be/xxxxxxxxxxx Название",
        "/video list",
        "/video del <id>",
      ].join("\n"),
    );
    return;
  }

  const urlToken = rest.find((part) => parseYoutubeId(part));
  const youtubeId = urlToken ? parseYoutubeId(urlToken) : null;
  if (!youtubeId) {
    await ctx.reply("В команде нет ссылки YouTube.");
    return;
  }

  const title =
    rest
      .filter((part) => part !== urlToken)
      .join(" ")
      .trim()
      .slice(0, 200) || "Ролик";

  const now = new Date();
  await col.updateOne(
    { youtubeId },
    {
      $set: {
        youtubeId,
        title,
        kind,
        telegramUserId: ctx.from?.id,
      },
      $setOnInsert: { createdAt: now },
    },
    { upsert: true },
  );

  await ctx.reply(
    `Ролик сохранён (${kindLabel(kind)}): «${title}»\nhttps://youtu.be/${youtubeId}`,
  );
});

bot.command("drafts", async (ctx) => {
  if (!isAdmin(ctx.from?.id)) return;
  const col = await getPostsCollection();
  const drafts = await col
    .find({ published: false })
    .sort({ createdAt: -1 })
    .limit(10)
    .toArray();

  if (drafts.length === 0) {
    await ctx.reply("Черновиков нет.");
    return;
  }

  const lines = drafts.map(
    (d) =>
      `• ${d._id?.toString()} — ${d.title} (${d.createdAt
        .toISOString()
        .slice(0, 10)})`
  );
  await ctx.reply(["Последние черновики:", ...lines].join("\n"));
});

async function publishPost(postId: ObjectId): Promise<InfoPostDoc | null> {
  const col = await getPostsCollection();
  const now = new Date();
  const result = await col.findOneAndUpdate(
    { _id: postId, published: false },
    { $set: { published: true, updatedAt: now } },
    { returnDocument: "after" }
  );
  return result ?? null;
}

bot.command("publish", async (ctx) => {
  if (!isAdmin(ctx.from?.id)) return;

  const reply = ctx.message.reply_to_message;
  const text = "text" in ctx.message ? ctx.message.text : "";
  const arg = text.split(/\s+/).slice(1).join(" ").trim();

  let postId: ObjectId | null = null;

  if (reply && "text" in reply && reply.text) {
    const match = reply.text.match(
      /Черновик сохранён\.\s*ID:\s*([a-f0-9]{24})/i
    );
    if (match?.[1]) {
      postId = new ObjectId(match[1]);
    }
  }

  if (!postId && arg && ObjectId.isValid(arg)) {
    postId = new ObjectId(arg);
  }

  if (!postId) {
    const col = await getPostsCollection();
    const latest = await col.findOne(
      { published: false },
      { sort: { createdAt: -1 } }
    );
    if (latest?._id) {
      postId = latest._id;
    }
  }

  if (!postId) {
    await ctx.reply("Нет черновика для публикации.");
    return;
  }

  const published = await publishPost(postId);
  if (!published) {
    await ctx.reply("Черновик не найден или уже опубликован.");
    return;
  }

  await ctx.reply(
    `Опубликовано: «${published.title}»\nID: ${published._id?.toString()}`
  );
});

bot.on("text", async (ctx) => {
  const userId = ctx.from?.id;
  if (!isAdmin(userId)) {
    await ctx.reply("Доступ запрещён.");
    return;
  }

  const raw = "text" in ctx.message ? ctx.message.text.trim() : "";
  if (!raw || raw.startsWith("/")) {
    return;
  }

  const { title, content } = parseTitleAndContent(raw);
  const now = new Date();
  const doc: InfoPostDoc = {
    title,
    content,
    published: false,
    createdAt: now,
    updatedAt: now,
    source: "telegram",
    telegramMessageId: ctx.message.message_id,
    telegramChatId: ctx.chat.id,
    telegramUserId: userId,
  };

  const col = await getPostsCollection();
  const insert = await col.insertOne(doc);

  await ctx.reply(
    [
      "Черновик сохранён.",
      `ID: ${insert.insertedId.toString()}`,
      `Заголовок: ${title}`,
      "",
      "Команда /publish опубликует запись на сайте.",
    ].join("\n")
  );
});

async function ensureIndexes() {
  const col = await getPostsCollection();
  await col.createIndex({ published: 1, createdAt: -1 });
  const videos = await getVideosCollection();
  await videos.createIndex({ youtubeId: 1 }, { unique: true });
  await videos.createIndex({ kind: 1, createdAt: 1 });
}

ensureIndexes()
  .then(() => bot.launch())
  .then(() => {
    console.log("Telegram bot started (long polling)");
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });

process.once("SIGINT", () => bot.stop("SIGINT"));
process.once("SIGTERM", () => bot.stop("SIGTERM"));
