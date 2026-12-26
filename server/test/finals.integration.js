import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server-core";
import { createApp } from "../src/app.js";
import { Booking, User, Ground, Venue } from "../src/models/index.js";
import { seed } from "../src/seed.js";

test("player reservations, owner access and publication with isolated MongoDB", async (t) => {
  const db = await MongoMemoryServer.create();
  t.after(async () => {
    await mongoose.disconnect();
    await db.stop();
  });
  await mongoose.connect(db.getUri("integration"));
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
  await seed();
  const app = createApp();
  const [alice, bob, admin] = [1, 2, 3].map(() => request.agent(app));
  const player = {
    name: "Ali Khan",
    email: "ali@example.org",
    password: "test-only-password",
  };
  await request(app).get("/api/bookings").expect(401);
  await alice
    .post("/api/auth/register")
    .send({ ...player, roles: ["admin"] })
    .expect(400);
  await alice.post("/api/auth/register").send(player).expect(201);
  await bob
    .post("/api/auth/register")
    .send({ ...player, email: "bob@example.org" })
    .expect(201);
  await admin
    .post("/api/auth/register")
    .send({ ...player, email: "admin@example.org" })
    .expect(201);
  await User.updateOne(
    { email: "admin@example.org" },
    { $addToSet: { roles: "admin" } },
  );
  await alice.get("/api/admin").expect(403);
  const catalogue = await alice.get("/api/venues?sport=Futsal").expect(200);
  const ground = catalogue.body.data[0].grounds[0]._id;
  const date = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);
  const path = "/api/grounds/" + ground + "/slots?date=" + date;
  const slots = (await alice.get(path).expect(200)).body.slots;
  assert.equal(slots.find((s) => s.hour === 17).price, 3500);
  assert.equal(slots.find((s) => s.hour === 18).price, 5000);
  const payload = { ground, date, hour: 18, price: 5000 };
  await alice
    .post("/api/bookings")
    .send({ ...payload, price: 1 })
    .expect(409);
  const results = await Promise.all(
    [alice, bob].map((agent) => agent.post("/api/bookings").send(payload)),
  );
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409]);
  const [winner, other] =
    results[0].status === 201 ? [alice, bob] : [bob, alice];
  const booking = (await winner.get("/api/bookings").expect(200)).body
    .bookings[0];
  assert.equal(booking.startsAt, date + "T13:00:00.000Z");
  assert.equal((await other.get("/api/bookings")).body.bookings.length, 0);
  assert.ok(!(await other.get(path)).body.slots.some((s) => s.hour === 18));
  const cancel = "/api/bookings/" + booking._id + "/cancel";
  await other.post(cancel).send({}).expect(409);
  await winner.post(cancel).send({}).expect(200);
  await other.post("/api/bookings").send(payload).expect(201);
  assert.equal(await Booking.countDocuments({ status: "confirmed" }), 1);
  await alice.get("/api/owner").expect(403);
  const application = await alice
    .post("/api/owner-applications")
    .send({
      name: player.name,
      email: player.email,
      phone: "03001234567",
      venueName: "New Club",
      area: "DHA",
      sport: "Padel",
      linkAccount: true,
    })
    .expect(201);
  await admin
    .patch("/api/admin/applications/" + application.body.id)
    .send({ status: "approved" })
    .expect(200);
  await alice.post("/api/auth/logout").send({}).expect(200);
  await alice.get("/api/bookings").expect(401);
  await alice
    .post("/api/auth/login")
    .send({ email: player.email, password: "wrong-pass" })
    .expect(401);
  const login = await alice
    .post("/api/auth/login")
    .send({ email: player.email, password: player.password })
    .expect(200);
  assert.ok(login.body.user.roles.includes("owner"));
  assert.equal(login.body.user.passwordHash, undefined);
  const prices = { hourlyRate: 2500, peakRate: 3000 };
  await alice
    .patch("/api/owner/grounds/" + ground)
    .send(prices)
    .expect(404);
  const listing = await alice
    .post("/api/owner/venues")
    .send({
      ...prices,
      name: "New Club",
      sport: "Padel",
      area: "DHA",
      address: "Street 7",
      description: "A good local club.",
    })
    .expect(201);
  const venue = await Venue.findById(listing.body.id);
  await bob.get("/api/venues/" + venue.slug).expect(404);
  await admin
    .patch("/api/admin/venues/" + venue.id)
    .send({ status: "published" })
    .expect(200);
  const court = await Ground.findOne({ venue: venue.id });
  await alice
    .patch("/api/owner/grounds/" + court.id)
    .send({ ...prices, peakRate: 4400 })
    .expect(200);
  const live = await bob.get("/api/venues/" + venue.slug).expect(200);
  assert.equal(live.body.data.grounds[0].peakRate, 4400);
  await bob
    .post("/api/bookings")
    .send({ ...payload, ground: court.id, price: 4400 })
    .expect(201);
  assert.equal(
    (await alice.get("/api/owner").expect(200)).body.bookings.length,
    1,
  );
  const enquiry = await bob
    .post("/api/enquiries")
    .send({
      name: player.name,
      email: player.email,
      message: "Question about timings",
    })
    .expect(201);
  await admin
    .patch("/api/admin/enquiries/" + enquiry.body.id)
    .send({ status: "resolved" })
    .expect(200);
  assert.equal((await admin.get("/api/admin")).body.enquiries.length, 0);
});
