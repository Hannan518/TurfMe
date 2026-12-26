import { z } from "zod";
import { randomBytes } from "node:crypto";
import { Booking, Ground, Venue } from "../models/index.js";
const id = z.string().regex(/^[a-f0-9]{24}$/i);
const day = z.iso.date();
const hourMs = 3600000;

async function schedule(groundId, date) {
  const ground = await Ground.findOne({ _id: groundId, active: true });
  if (
    !ground ||
    !(await Venue.exists({ _id: ground.venue, status: "published" }))
  )
    return null;
  const midnight = new Date(date + "T00:00:00+05:00");
  const weekday = new Date(date + "T00:00:00Z").getUTCDay();
  const hours = ground.openingHours.find((h) => h.weekday === weekday);
  const slots = [];
  if (hours)
    for (let hour = hours.opens; hour < hours.closes; hour++) {
      const startsAt = new Date(midnight.getTime() + hour * hourMs);
      if (startsAt.getTime() > Date.now())
        slots.push({
          hour,
          startsAt,
          price: hour >= 18 ? ground.peakRate : ground.hourlyRate,
        });
    }
  return slots;
}
export async function availability(req, res) {
  const ground = id.parse(req.params.id);
  const slots = await schedule(ground, day.parse(req.query.date));
  if (!slots) return res.status(404).json({ message: "Ground unavailable." });
  const taken = await Booking.distinct("startsAt", {
    ground,
    status: { $ne: "cancelled" },
    startsAt: { $in: slots.map((s) => s.startsAt) },
  });
  const occupied = new Set(taken.map((d) => d.getTime()));
  res.json({ slots: slots.filter((s) => !occupied.has(s.startsAt.getTime())) });
}
export async function reserve(req, res) {
  const { ground, date, hour, price } = z
    .strictObject({
      ground: id,
      date: day,
      hour: z.number().int().min(0).max(23),
      price: z.number().int().positive(),
    })
    .parse(req.body);
  const slots = await schedule(ground, date);
  const slot = slots?.find((s) => s.hour === hour);
  if (!slot || slot.price !== price)
    return res
      .status(409)
      .json({ message: "Time or price changed. Choose a slot again." });
  try {
    const booking = await Booking.create({
      ground,
      player: req.user._id,
      startsAt: slot.startsAt,
      endsAt: new Date(slot.startsAt.getTime() + hourMs),
      priceSnapshot: slot.price,
      reference: "TM-" + randomBytes(6).toString("hex").toUpperCase(),
    });
    res.status(201).json({ reference: booking.reference });
  } catch (error) {
    if (error.code !== 11000) throw error;
    res
      .status(409)
      .json({ message: "That slot is already booked. Choose another hour." });
  }
}
export function listBookings(filter) {
  return Booking.find(filter)
    .sort({ startsAt: -1 })
    .populate({
      path: "ground",
      select: "name sport venue",
      populate: { path: "venue", select: "name area" },
    })
    .lean();
}
export async function mine(req, res) {
  res.json({ bookings: await listBookings({ player: req.user._id }) });
}
export async function cancel(req, res) {
  const booking = await Booking.findOneAndUpdate(
    {
      _id: id.parse(req.params.id),
      player: req.user._id,
      status: "confirmed",
      startsAt: { $gt: new Date() },
    },
    { status: "cancelled" },
    { new: true },
  );
  if (!booking)
    return res.status(409).json({ message: "Booking cannot be cancelled." });
  res.json({ status: booking.status });
}
