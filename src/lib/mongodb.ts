import { MongoClient, Db } from "mongodb";

const dbName = process.env.MONGODB_DB_NAME ?? "shipa_info";

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

function getClientPromise(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not set");
  }

  if (!global._mongoClientPromise) {
    global._mongoClientPromise = new MongoClient(uri, {
      serverSelectionTimeoutMS: 10_000,
    }).connect();
  }
  return global._mongoClientPromise;
}

export async function getDb(): Promise<Db> {
  const client = await getClientPromise();
  return client.db(dbName);
}

export const POSTS_COLLECTION = "posts";
export const INQUIRIES_COLLECTION = "inquiries";
export const PAYSLIP_REQUESTS_COLLECTION = "payslip_requests";
export const ADVANCE_VIDEOS_COLLECTION = "advance_videos";
export const EMAIL_CODES_COLLECTION = "email_codes";
export const EMAIL_SESSIONS_COLLECTION = "email_sessions";
