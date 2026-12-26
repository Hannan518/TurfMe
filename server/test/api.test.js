import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import mongoose from "mongoose";
import { createApp } from "../src/app.js";
import {
  Enquiry,
  OwnerApplication,
  Booking,
  Venue,
  User,
} from "../src/models/index.js";

const validEnquiry = {
  name: "Ali Khan",
  email: "ali@example.com",
  message: "Please tell me more about a ground in DHA.",
};

test("health reports missing storage without claiming persistence", async () => {
  const app = createApp({ storageReady: () => false });
  const health = await request(app).get("/api/health").expect(200);
  assert.equal(health.body.storage, "unavailable");
  await request(app).post("/api/enquiries").send(validEnquiry).expect(503);
  await request(app).get("/api/venues").expect(503);
});

test("valid enquiries are persisted before success and private fields cannot be supplied", async (t) => {
  const create = t.mock.method(Enquiry, "create", async (data) => {
    assert.equal(data.email, "ali@example.com");
    assert.equal(data.type, "contact");
    return { _id: "saved-enquiry" };
  });
  const app = createApp({ storageReady: () => true });
  const response = await request(app)
    .post("/api/enquiries")
    .send(validEnquiry)
    .expect(201);
  assert.equal(response.body.id, "saved-enquiry");
  assert.equal(create.mock.calls.length, 1);
  await request(app)
    .post("/api/enquiries")
    .send({ ...validEnquiry, status: "resolved" })
    .expect(400);
  assert.equal(create.mock.calls.length, 1);
});

test("invalid input, JSON, content type and cross-origin writes are rejected", async () => {
  const app = createApp({ storageReady: () => true });
  await request(app)
    .post("/api/enquiries")
    .send({ ...validEnquiry, email: "bad" })
    .expect(400);
  await request(app)
    .post("/api/enquiries")
    .send({ ...validEnquiry, message: "short" })
    .expect(400);
  await request(app).post("/api/enquiries").send("hello").expect(415);
  await request(app)
    .post("/api/enquiries")
    .set("Content-Type", "application/json")
    .send("{bad json")
    .expect(400);
  await request(app)
    .post("/api/enquiries")
    .set("Origin", "https://untrusted.example")
    .send(validEnquiry)
    .expect(403);
  await request(app)
    .post("/api/enquiries")
    .send({ ...validEnquiry, message: "x".repeat(20000) })
    .expect(413);
});

test("database failure cannot return a false successful submission", async (t) => {
  t.mock.method(Enquiry, "create", async () => {
    throw new Error("private database error");
  });
  const response = await request(createApp({ storageReady: () => true }))
    .post("/api/enquiries")
    .send(validEnquiry)
    .expect(500);
  assert.ok(!JSON.stringify(response.body).includes("private database error"));
});

test("owner applications validate contact and never grant roles or publish venues", async (t) => {
  const create = t.mock.method(OwnerApplication, "create", async (data) => {
    assert.equal(data.venueName, "Test Arena");
    return { _id: "application" };
  });
  const app = createApp({ storageReady: () => true });
  const data = {
    name: "Venue Owner",
    email: "owner@example.com",
    phone: "0300 1234567",
    venueName: "Test Arena",
    area: "DHA",
    sport: "Futsal",
  };
  await request(app).post("/api/owner-applications").send(data).expect(201);
  await request(app)
    .post("/api/owner-applications")
    .send({ ...data, roles: ["admin"] })
    .expect(400);
  await request(app)
    .post("/api/owner-applications")
    .send({ ...data, phone: "abc" })
    .expect(400);
  assert.equal(create.mock.calls.length, 1);
});

test("catalogue validates filters and escapes regex operators in search", async (t) => {
  let pipeline;
  t.mock.method(Venue, "aggregate", async (value) => {
    pipeline = value;
    return [{ data: [], count: [] }];
  });
  const app = createApp({ storageReady: () => true });
  await request(app).get("/api/venues?sport=Unknown").expect(400);
  await request(app).get("/api/venues?limit=500").expect(400);
  const response = await request(app)
    .get("/api/venues?search=%2E%2A&sport=Futsal")
    .expect(200);
  assert.deepEqual(response.body.data, []);
  assert.equal(pipeline[0].$match.status, "published");
  assert.equal(pipeline[0].$match.$or[0].name.$regex, "\\.\\*");
  assert.equal(pipeline[1].$lookup.pipeline[0].$match.sport, "Futsal");
});

test("unknown API paths and private collections have no public read endpoint", async () => {
  const app = createApp({ storageReady: () => true });
  await request(app).get("/api/enquiries").expect(404);
  await request(app).get("/api/users").expect(404);
  await request(app).get("/api/owner-applications").expect(404);
});

test("booking schema constrains duration and defines active-slot uniqueness", async () => {
  const id = () => new mongoose.Types.ObjectId();
  const data = {
    player: id(),
    ground: id(),
    reference: "PP-TEST",
    startsAt: new Date("2026-11-01T13:00:00Z"),
    endsAt: new Date("2026-11-01T14:00:00Z"),
    priceSnapshot: 3000,
  };
  await new Booking(data).validate();
  await assert.rejects(
    new Booking({
      ...data,
      endsAt: new Date("2026-11-01T15:00:00Z"),
    }).validate(),
  );
  await assert.rejects(new Booking({ ...data, priceSnapshot: -1 }).validate());
  const indexes = Booking.schema.indexes();
  assert.ok(
    indexes.some(
      ([keys, options]) =>
        keys.ground === 1 &&
        keys.startsAt === 1 &&
        options.unique &&
        options.partialFilterExpression,
    ),
  );
  assert.equal(User.schema.path("passwordHash").options.select, false);
});
