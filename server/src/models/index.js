import mongoose from "mongoose";

const { Schema, model, models } = mongoose;
const reference = (ref, required = true) => ({
  type: Schema.Types.ObjectId,
  ref,
  required,
});
const email = {
  type: String,
  required: true,
  lowercase: true,
  trim: true,
  maxlength: 200,
};
const options = { timestamps: true, strict: "throw" };

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { ...email, unique: true },
    passwordHash: { type: String, required: true, select: false },
    roles: [{ type: String, enum: ["player", "owner", "admin"] }],
    accountStatus: {
      type: String,
      enum: ["active", "suspended"],
      default: "active",
    },
  },
  options,
);

const venueSchema = new Schema(
  {
    owner: reference("User"),
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: {
      type: String,
      required: true,
      unique: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },
    area: {
      type: String,
      required: true,
      enum: ["DHA", "Johar Town", "Gulberg", "Model Town", "Bahria Town"],
    },
    address: { type: String, required: true, maxlength: 300 },
    description: { type: String, required: true, maxlength: 3000 },
    images: [
      {
        url: { type: String, required: true },
        alt: { type: String, default: "" },
      },
    ],
    amenities: [{ type: String, maxlength: 60 }],
    status: {
      type: String,
      enum: ["draft", "pending", "published", "changes-requested", "suspended"],
      default: "draft",
    },
  },
  options,
);
venueSchema.index({ status: 1, area: 1 });

const groundSchema = new Schema(
  {
    venue: reference("Venue"),
    name: { type: String, required: true, maxlength: 120 },
    sport: {
      type: String,
      enum: ["Futsal", "Cricket", "Padel"],
      required: true,
    },
    hourlyRate: {
      type: Number,
      required: true,
      min: 1,
      max: 100000,
      validate: Number.isInteger,
    },
    peakRate: {
      type: Number,
      required: true,
      min: 1,
      max: 100000,
      validate: Number.isInteger,
    },
    openingHours: [
      {
        weekday: { type: Number, min: 0, max: 6 },
        opens: { type: Number, min: 0, max: 23 },
        closes: { type: Number, min: 1, max: 24 },
      },
    ],
    active: { type: Boolean, default: true },
  },
  options,
);
groundSchema.index({ venue: 1, active: 1, sport: 1 });

const bookingSchema = new Schema(
  {
    player: reference("User"),
    ground: reference("Ground"),
    startsAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },
    priceSnapshot: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isInteger,
    },
    reference: { type: String, required: true, unique: true },
    status: {
      type: String,
      enum: ["confirmed", "cancelled", "completed", "no-show"],
      default: "confirmed",
    },
    paymentStatus: {
      type: String,
      enum: ["due-at-venue", "collected", "adjustment-required"],
      default: "due-at-venue",
    },
    cancellationReason: { type: String, maxlength: 1000 },
  },
  options,
);
bookingSchema.pre("validate", function () {
  if (this.startsAt && this.endsAt && this.endsAt - this.startsAt !== 3600000)
    this.invalidate("endsAt", "A booking must be exactly one hour.");
  if (
    this.startsAt &&
    (this.startsAt.getUTCMinutes() ||
      this.startsAt.getUTCSeconds() ||
      this.startsAt.getUTCMilliseconds())
  )
    this.invalidate("startsAt", "Bookings start on an hour boundary.");
});
bookingSchema.index(
  { ground: 1, startsAt: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ["confirmed", "completed", "no-show"] },
    },
  },
);
bookingSchema.index({ player: 1, startsAt: -1 });

const reviewSchema = new Schema(
  {
    booking: { ...reference("Booking"), unique: true },
    player: reference("User"),
    venue: reference("Venue"),
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true,
      validate: Number.isInteger,
    },
    text: { type: String, required: true, maxlength: 2000 },
    visibility: {
      type: String,
      enum: ["visible", "hidden"],
      default: "visible",
    },
  },
  options,
);
reviewSchema.index({ venue: 1, visibility: 1 });

const enquirySchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email,
    phone: { type: String, trim: true, maxlength: 30 },
    type: { type: String, enum: ["contact", "ground"], default: "contact" },
    venue: reference("Venue", false),
    message: { type: String, required: true, maxlength: 3000 },
    status: { type: String, enum: ["open", "resolved"], default: "open" },
  },
  options,
);

export const Session =
  models.Session ||
  model(
    "Session",
    new Schema({
      _id: String,
      user: reference("User"),
      expiresAt: { type: Date, required: true, expires: 0 },
    }),
  );
const applicationSchema = new Schema(
  {
    applicant: reference("User", false),
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email,
    phone: { type: String, required: true, maxlength: 30 },
    venueName: { type: String, required: true, maxlength: 120 },
    area: { type: String, required: true },
    sport: {
      type: String,
      required: true,
      enum: ["Futsal", "Cricket", "Padel"],
    },
    message: { type: String, maxlength: 3000, default: "" },
    status: {
      type: String,
      enum: ["pending", "approved", "changes-requested", "rejected"],
      default: "pending",
    },
  },
  options,
);

export const User = models.User || model("User", userSchema);
export const Venue = models.Venue || model("Venue", venueSchema);
export const Ground = models.Ground || model("Ground", groundSchema);
export const Booking = models.Booking || model("Booking", bookingSchema);
export const Review = models.Review || model("Review", reviewSchema);
export const Enquiry = models.Enquiry || model("Enquiry", enquirySchema);
export const OwnerApplication =
  models.OwnerApplication || model("OwnerApplication", applicationSchema);
