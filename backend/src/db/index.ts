import mongoose from "mongoose";
import { env } from "../config/env.js";

let connectionPromise: Promise<typeof mongoose> | null = null;

/**
 * Establishes and caches a singleton Mongoose/MongoDB connection.
 * Pool & timeout settings are tuned for a traditional OLTP Express server
 * running against MongoDB Atlas (conservative pool to respect Atlas connection limits).
 */
export async function dbConnect(uri: string = env.MONGODBURL): Promise<typeof mongoose> {
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  connectionPromise = mongoose
    .connect(uri, {
      maxPoolSize: 20, // Conservative OLTP ceiling suitable for Atlas shared/small clusters
      minPoolSize: 2, // Keep a small warm pool to reduce cold-query latency
      maxIdleTimeMS: 300_000, // Prune idle sockets after 5 minutes
      connectTimeoutMS: 10_000, // Fail fast on initial TCP/TLS handshake issues
      socketTimeoutMS: 30_000, // Prevent hanging CRUD queries
      serverSelectionTimeoutMS: 5_000, // Quick failover/error on unreachable replica set
    })
    .catch((error: unknown) => {
      connectionPromise = null;
      throw error;
    });

  return connectionPromise;
}

/**
 * Gracefully closes the Mongoose connection (used during shutdown and tests).
 */
export async function dbDisconnect(): Promise<void> {
  connectionPromise = null;
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

/**
 * Returns the underlying native MongoDB Db and MongoClient from the active Mongoose connection.
 */
export function getMongoConnection() {
  if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
    throw new Error("MongoDB connection is not established. Call dbConnect() first.");
  }
  const client = mongoose.connection.getClient();
  const db = mongoose.connection.db;
  return { client, db };
}
