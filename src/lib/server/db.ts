import mongoose from "mongoose";

interface MongooseGlobalCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  warnedMissingUri?: boolean;
}

declare global {
  var __nafisbdMongooseCache: MongooseGlobalCache | undefined;
}

const cache: MongooseGlobalCache =
  globalThis.__nafisbdMongooseCache ??
  (globalThis.__nafisbdMongooseCache = { conn: null, promise: null });

/**
 * Shared Mongoose connection pool reused across `src/lib/data/mongodb.ts`
 * and all `/api/*` route handlers so serverless/Node processes never open
 * duplicate pools.
 */
export async function connectDB(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not defined in environment variables.");
  }

  if (cache.conn) {
    return cache.conn;
  }

  if (!cache.promise) {
    cache.promise = mongoose.connect(uri, {
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });
  }

  try {
    cache.conn = await cache.promise;
    return cache.conn;
  } catch (err) {
    cache.promise = null;
    throw err;
  }
}

