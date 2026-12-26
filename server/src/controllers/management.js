import { z } from "zod";
import { Venue, Ground, OwnerApplication, Enquiry } from "../models/index.js";
import { listBookings } from "./bookings.js";
import { applicationInput } from "../validation.js";
import { randomBytes } from "node:crypto";

const id = z.string().regex(/^[a-f0-9]{24}$/i);
const rate = z.number().int().min(1).max(100000);
const prices = z.strictObject({ hourlyRate: rate, peakRate: rate });
const listing = prices.extend({
  name: applicationInput.shape.venueName,
  area: applicationInput.shape.area,
  sport: applicationInput.shape.sport,
  address: z.string().trim().min(4).max(300),
  description: z.string().trim().min(10).max(3000),
});

export async function ownerHome(req, res) {
  const venues = await Venue.find({ owner: req.user._id }).lean();
  const grounds = await Ground.find({
    venue: { $in: venues.map((v) => v._id) },
  });
  const bookings = await listBookings({
    ground: { $in: grounds.map((g) => g._id) },
  });
  res.json({ venues, grounds, bookings });
}
export async function addVenue(req, res) {
  const { name, area, sport, address, description, hourlyRate, peakRate } =
    listing.parse(req.body);
  const slug = "venue-" + randomBytes(10).toString("hex");
  const venue = await Venue.create({
    owner: req.user._id,
    name,
    area,
    address,
    description,
    slug,
    status: "draft",
    images: [
      {
        url: sport === "Futsal" ? "/venues/futsal.jpg" : "/venues/ground.jpg",
        alt: sport + " ground",
      },
    ],
  });
  try {
    await Ground.create({
      venue: venue._id,
      name: sport + " Ground 1",
      sport,
      hourlyRate,
      peakRate,
      openingHours: Array.from({ length: 7 }, (_, weekday) => ({
        weekday,
        opens: 8,
        closes: 24,
      })),
    });
  } catch (error) {
    await Venue.deleteOne({ _id: venue._id, status: "draft" });
    throw error;
  }
  venue.status = "pending";
  await venue.save();
  res.status(201).json({ id: venue._id });
}
export async function updateRates(req, res) {
  const venues = await Venue.distinct("_id", { owner: req.user._id });
  const result = await Ground.updateOne(
    { _id: id.parse(req.params.id), venue: { $in: venues } },
    prices.parse(req.body),
    { runValidators: true },
  );
  if (!result.matchedCount)
    return res.status(404).json({ message: "Ground unavailable." });
  res.json({ updated: true });
}
export async function adminHome(req, res) {
  const [venues, applications, enquiries] = await Promise.all([
    Venue.find({ status: "pending" }).populate("owner", "name email"),
    OwnerApplication.find({ status: "pending" }).sort({ createdAt: 1 }),
    Enquiry.find({ status: "open" }).sort({ createdAt: 1 }),
  ]);
  res.json({ venues, applications, enquiries });
}
export async function review(req, res) {
  const kind = z
    .enum(["venues", "applications", "enquiries"])
    .parse(req.params.kind);
  const [Model, current, choices] = {
    venues: [Venue, "pending", ["published", "suspended"]],
    applications: [OwnerApplication, "pending", ["approved", "rejected"]],
    enquiries: [Enquiry, "open", ["resolved"]],
  }[kind];
  const status = z.enum(choices).parse(req.body?.status);
  const filter = { _id: id.parse(req.params.id), status: current };
  if (kind === "venues") filter.owner = { $ne: req.user._id };
  if (kind === "applications" && status === "approved")
    filter.applicant = { $exists: true, $ne: req.user._id };
  const result = await Model.updateOne(
    filter,
    { status },
    { runValidators: true },
  );
  if (!result.matchedCount)
    return res
      .status(409)
      .json({ message: "Already reviewed, unlinked, or your own submission." });
  res.json({ status });
}
