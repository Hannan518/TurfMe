import { MongoMemoryServer } from "mongodb-memory-server-core";
import { mkdir } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";

export async function startLocalDatabase() {
  const dbPath = join(process.env.LOCALAPPDATA || homedir(), "TurfMe", "mongo");
  await mkdir(dbPath, { recursive: true });
  const db = await MongoMemoryServer.create({
    instance: {
      dbPath,
      storageEngine: "wiredTiger",
      ip: "127.0.0.1",
      dbName: "turfme",
    },
  });
  return db;
}
