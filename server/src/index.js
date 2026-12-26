import { env } from "./config/env.js";
import mongoose from "mongoose";
import { createApp } from "./app.js";

mongoose.set("bufferCommands", false);
let local;
if (
  !env.MONGODB_URI &&
  env.NODE_ENV === "development" &&
  process.argv.includes("--local")
) {
  const { startLocalDatabase } = await import("./localDatabase.js");
  local = await startLocalDatabase();
  await mongoose.connect(local.getUri("turfme"));
  const { demoAccounts } = await import("./demoAccounts.js");
  const { seed } = await import("./seed.js");
  await demoAccounts();
  await seed();
} else if (env.MONGODB_URI) {
  try {
    await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
    console.log("MongoDB connected.");
  } catch (error) {
    console.error("MongoDB connection failed. Check MONGODB_URI.");
    if (env.NODE_ENV === "production") process.exit(1);
  }
} else
  console.log(
    "MongoDB is not configured. Read/write data endpoints return 503; frontend development can show labeled demo venues.",
  );

if (mongoose.connection.readyState === 1)
  await Promise.all(
    Object.values(mongoose.models).map((model) => model.init()),
  );
const server = createApp().listen(env.PORT, env.HOST, () =>
  console.log(`TurfMe API: http://${env.HOST}:${env.PORT}`),
);
async function shutdown() {
  server.close(async () => {
    await mongoose.disconnect();
    if (local) await local.stop({ doCleanup: false });
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000).unref();
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
