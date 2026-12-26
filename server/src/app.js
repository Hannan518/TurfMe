import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";
import { ZodError } from "zod";
import { fileURLToPath } from "node:url";
import { existsSync } from "node:fs";
import publicRoutes from "./routes/publicRoutes.js";

export function createApp({
  storageReady = () => mongoose.connection.readyState === 1,
} = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          "default-src": ["'self'"],
          "script-src": ["'self'"],
          "style-src": ["'self'", "https://fonts.googleapis.com"],
          "font-src": ["'self'", "https://fonts.gstatic.com"],
          "img-src": ["'self'", "data:", "https:"],
          "connect-src": ["'self'"],
          "upgrade-insecure-requests":
            process.env.NODE_ENV === "production" ? [] : null,
        },
      },
    }),
  );
  app.use(
    "/api",
    rateLimit({
      windowMs: 60000,
      limit: 120,
      standardHeaders: "draft-8",
      legacyHeaders: false,
      message: { message: "Please slow down and try again shortly." },
    }),
  );
  app.use("/api", (req, res, next) => {
    if (
      !["GET", "HEAD", "OPTIONS"].includes(req.method) &&
      !req.is("application/json")
    )
      return res
        .status(415)
        .json({ message: "Send requests as application/json." });
    const origin = req.get("Origin");
    if (
      !["GET", "HEAD", "OPTIONS"].includes(req.method) &&
      origin &&
      origin !== `${req.protocol}://${req.get("host")}`
    )
      return res
        .status(403)
        .json({ message: "Cross-origin submissions are not allowed." });
    next();
  });
  app.use(express.json({ limit: "16kb" }));
  app.use("/api", (req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });
  app.use("/api", publicRoutes(storageReady));
  app.use("/api", (req, res) =>
    res.status(404).json({ message: "API route not found." }),
  );

  const dist = fileURLToPath(new URL("../../client/dist/", import.meta.url));
  if (existsSync(dist)) {
    app.use(express.static(dist, { index: false, maxAge: "1h" }));
    app.get("/{*path}", (req, res, next) => {
      if (req.path.includes(".")) return next();
      res.set("Cache-Control", "no-store").sendFile(`${dist}/index.html`);
    });
  }
  app.use((req, res) => res.status(404).json({ message: "Page not found." }));
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (error instanceof ZodError)
      return res.status(400).json({
        message: error.issues
          .map((i) => `${i.path.join(".") || "Request"}: ${i.message}`)
          .join(" "),
        code: "VALIDATION_ERROR",
      });
    if (error.type === "entity.too.large")
      return res.status(413).json({ message: "Request is too large." });
    if (error.type === "entity.parse.failed")
      return res.status(400).json({ message: "Invalid JSON." });
    if (error.code === 11000)
      return res.status(409).json({ message: "That record already exists." });
    console.error("API error:", error.name);
    res.status(500).json({
      message: "An unexpected error occurred. Please try again later.",
    });
  });
  return app;
}
