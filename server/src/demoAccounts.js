import { randomBytes, scryptSync } from "node:crypto";
import { User } from "./models/index.js";
import { writeFile, readFile } from "node:fs/promises";
import { join } from "node:path";
import { homedir } from "node:os";

export async function demoAccounts() {
  const file = join(
    process.env.LOCALAPPDATA || homedir(),
    "TurfMe",
    "demo-accounts.json",
  );
  let accounts;
  try {
    accounts = JSON.parse(await readFile(file, "utf8"));
  } catch (err) {
    if (err.code !== "ENOENT") throw err;
    accounts = ["admin", "owner"].map((role) => ({
      role,
      email:
        role === "owner"
          ? "demo-owner@pitchpoint.example"
          : "admin@turfme.example",
      password: randomBytes(12).toString("hex"),
    }));
    await writeFile(file, JSON.stringify(accounts, null, 2), {
      flag: "wx",
      mode: 0o600,
    });
  }
  for (const { role, email, password } of accounts) {
    const salt = randomBytes(16).toString("hex");
    const passwordHash = [
      "scrypt",
      salt,
      scryptSync(password, salt, 64).toString("hex"),
    ].join(":");
    await User.updateOne(
      { email },
      {
        $setOnInsert: {
          name: "Demo " + role,
          email,
          passwordHash,
          roles: ["player", role],
        },
      },
      { upsert: true },
    );
  }
  console.log("Local demo logins saved in", file);
}
