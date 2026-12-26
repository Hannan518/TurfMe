import { z } from "zod";

const name = z.string().trim().min(2).max(100);
const email = z.email().trim().toLowerCase().max(200);
const phone = z
  .string()
  .trim()
  .max(30)
  .regex(/^[+\d()\s-]*$/, "Enter a valid phone number.");
const areas = ["DHA", "Johar Town", "Gulberg", "Model Town", "Bahria Town"];
const sports = ["Futsal", "Cricket", "Padel"];

export const venueQuery = z
  .object({
    search: z.string().trim().max(100).optional(),
    sport: z.enum(sports).optional(),
    area: z.enum(areas).optional(),
    sort: z.enum(["name", "price"]).default("name"),
    page: z.coerce.number().int().min(1).max(1000).default(1),
    limit: z.coerce.number().int().min(1).max(30).default(12),
  })
  .strict();
export const slugParam = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .max(160);
export const enquiryInput = z
  .object({
    name,
    email,
    phone: phone.optional().default(""),
    message: z.string().trim().min(10).max(3000),
    type: z.enum(["contact", "ground"]).default("contact"),
    venue: z
      .string()
      .regex(/^[a-f\d]{24}$/i)
      .optional(),
  })
  .strict();
export const applicationInput = z
  .object({
    name,
    email,
    phone: phone.refine(
      (v) => v.replace(/\D/g, "").length >= 7,
      "Enter your contact number.",
    ),
    venueName: z.string().trim().min(2).max(120),
    area: z.enum(areas),
    sport: z.enum(sports),
    message: z.string().trim().max(3000).optional().default(""),
  })
  .strict();
