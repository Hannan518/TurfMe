import { Router } from "express";
import rateLimit from "express-rate-limit";
import {
  identify,
  requireRole,
  register,
  login,
  logout,
  currentUser,
} from "../controllers/auth.js";
import {
  availability,
  reserve,
  mine,
  cancel,
} from "../controllers/bookings.js";
import {
  ownerHome,
  addVenue,
  updateRates,
  adminHome,
  review,
} from "../controllers/management.js";

const router = Router();
const authLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  message: { message: "Too many attempts. Try again in 15 minutes." },
});
router.post("/auth/register", authLimit, register);
router.post("/auth/login", authLimit, login);
router.post("/auth/logout", logout);
router.get("/auth/me", identify, currentUser);
router.get("/grounds/:id/slots", availability);
router.use("/bookings", identify, requireRole("player"));
router.get("/bookings", mine);
router.post("/bookings", reserve);
router.post("/bookings/:id/cancel", cancel);
router.use("/owner", identify, requireRole("owner"));
router.get("/owner", ownerHome);
router.post("/owner/venues", addVenue);
router.patch("/owner/grounds/:id", updateRates);
router.use("/admin", identify, requireRole("admin"));
router.get("/admin", adminHome);
router.patch("/admin/:kind/:id", review);
export default router;
