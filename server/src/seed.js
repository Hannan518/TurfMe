import { env } from "./config/env.js";
import mongoose from "mongoose";
import { randomBytes, scryptSync } from "node:crypto";
import { User, Venue, Ground } from "./models/index.js";

export async function seed() {
  if (env.NODE_ENV === "production") throw new Error("Seeding disabled.");
  await seedRecords();
}

async function run() {
  if (!env.MONGODB_URI)
    throw new Error("Set MONGODB_URI in the root .env before seeding.");
  if (env.NODE_ENV === "production")
    throw new Error("Demonstration seeding is disabled in production.");
  try {
    await mongoose.connect(env.MONGODB_URI);
    await seed();
  } finally {
    await mongoose.disconnect();
  }
}
async function seedRecords() {
  const salt = randomBytes(16).toString("hex");
  const hash = `scrypt:${salt}:${scryptSync(randomBytes(32).toString("hex"), salt, 64).toString("hex")}`;
  const owner = await User.findOneAndUpdate(
    { email: "demo-owner@pitchpoint.example" },
    {
      $setOnInsert: {
        name: "Demo Venue Owner",
        email: "demo-owner@pitchpoint.example",
        passwordHash: hash,
        roles: ["owner"],
      },
    },
    { upsert: true, new: true, runValidators: true },
  );
  const records = [
    {
      name: "GreenLine Futsal Arena",
      slug: "greenline-futsal-arena",
      area: "DHA",
      sport: "Futsal",
      rate: 3500,
      peak: 5000,
      image: "/venues/futsal.jpg",
    },
    {
      name: "Johar Sports Turf",
      slug: "johar-sports-turf",
      area: "Johar Town",
      sport: "Cricket",
      rate: 2800,
      peak: 4000,
      image: "/venues/ground.jpg",
    },
    {
      name: "Gulberg Padel Club",
      slug: "gulberg-padel-club",
      area: "Gulberg",
      sport: "Padel",
      rate: 5000,
      peak: 6500,
      image: "/venues/ground.jpg",
    },
  ];
  for (const record of records) {
    const venue = await Venue.findOneAndUpdate(
      { slug: record.slug },
      {
        $setOnInsert: {
          owner: owner._id,
          name: record.name,
          slug: record.slug,
          area: record.area,
          address: `${record.area}, Lahore, Pakistan`,
          description: `A fictional demonstration venue for ${record.sport.toLowerCase()} sessions in Lahore.`,
          images: [{ url: record.image, alt: "Illustrative sports ground" }],
          amenities: ["Floodlights", "Parking", "Washrooms"],
          status: "published",
        },
      },
      { upsert: true, new: true, runValidators: true },
    );
    await Ground.findOneAndUpdate(
      { venue: venue._id, name: `${record.sport} Ground 1` },
      {
        $setOnInsert: {
          venue: venue._id,
          name: `${record.sport} Ground 1`,
          sport: record.sport,
          hourlyRate: record.rate,
          peakRate: record.peak,
          openingHours: Array.from({ length: 7 }, (_, weekday) => ({
            weekday,
            opens: 8,
            closes: 24,
          })),
        },
      },
      { upsert: true, runValidators: true },
    );
  }
  console.log("Demo venues ready.");
}
import { pathToFileURL } from "node:url";
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await run();
