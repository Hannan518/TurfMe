import accountRoutes from "./accountRoutes.js";
import { identify } from "../controllers/auth.js";
import { Router } from "express";
import rateLimit from "express-rate-limit";
import { listVenues, getVenue } from "../controllers/venueController.js";
import {
  createEnquiry,
  createOwnerApplication,
} from "../controllers/enquiryController.js";

export default function publicRoutes(storageReady) {
  const router = Router();
  router.get("/health", (req, res) =>
    res.json({
      status: "ok",
      storage: storageReady() ? "connected" : "unavailable",
    }),
  );
  router.use((req, res, next) =>
    storageReady()
      ? next()
      : res.status(503).json({
          message:
            "This service is temporarily unavailable. Please try again later.",
        }),
  );
  router.use(accountRoutes);
  router.get("/venues", listVenues);
  router.get("/venues/:slug", getVenue);
  const submissionLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      message: "Too many submissions. Please try again in 15 minutes.",
    },
  });
  router.post("/enquiries", submissionLimit, createEnquiry);
  router.post(
    "/owner-applications",
    submissionLimit,
    identify,
    createOwnerApplication,
  );
  return router;
}
