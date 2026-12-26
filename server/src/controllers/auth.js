import { randomBytes, createHash, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { z } from "zod";
import { User, Session, OwnerApplication } from "../models/index.js";

const derive = promisify(scrypt);
const credentials = z.strictObject({
  email: z.string().trim().toLowerCase().pipe(z.email().max(200)),
  password: z.string().min(8).max(128),
});
const lifetime = 7 * 24 * 60 * 60 * 1000;
const options = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/api",
};
const digest = (token) => createHash("sha256").update(token).digest("hex");
const account = (user) => ({
  name: user.name,
  email: user.email,
  roles: user.roles,
});
function key(req) {
  const token = req.headers.cookie?.match(
    /(?:^|;\s*)turfme=([a-f0-9]{64})(?:;|$)/,
  )?.[1];
  return token && digest(token);
}
async function signIn(req, res, user, status) {
  await includeOwnerRole(user);
  const token = randomBytes(32).toString("hex");
  if (key(req)) await Session.deleteOne({ _id: key(req) });
  await Session.create({
    _id: digest(token),
    user: user._id,
    expiresAt: new Date(Date.now() + lifetime),
  });
  res.cookie("turfme", token, { ...options, maxAge: lifetime });
  res.status(status).json({ user: account(user) });
}
export async function register(req, res) {
  const { name, email, password } = credentials
    .extend({ name: z.string().trim().min(2).max(100) })
    .parse(req.body);
  const salt = randomBytes(16).toString("hex");
  const hash = await derive(password, salt, 64);
  const user = await User.create({
    name,
    email,
    passwordHash: ["scrypt", salt, hash.toString("hex")].join(":"),
    roles: ["player"],
  });
  await signIn(req, res, user, 201);
}
export async function login(req, res) {
  const { email, password } = credentials.parse(req.body);
  const user = await User.findOne({ email, accountStatus: "active" }).select(
    "+passwordHash",
  );
  const [, salt, hash] = user?.passwordHash.split(":") || [];
  const result = await derive(password, salt || "unknown", 64);
  if (
    !hash ||
    !/^[a-f0-9]{128}$/.test(hash) ||
    !timingSafeEqual(result, Buffer.from(hash, "hex"))
  )
    return res.status(401).json({ message: "Incorrect email or password." });
  await signIn(req, res, user, 200);
}
export async function logout(req, res) {
  if (key(req)) await Session.deleteOne({ _id: key(req) });
  res.clearCookie("turfme", options).json({ user: null });
}
export async function identify(req, res, next) {
  if (key(req)) {
    const session = await Session.findOne({
      _id: key(req),
      expiresAt: { $gt: new Date() },
    });
    if (session)
      req.user = await User.findOne({
        _id: session.user,
        accountStatus: "active",
      });
  }
  if (req.user) await includeOwnerRole(req.user);
  next();
}
async function includeOwnerRole(user) {
  if (
    !user.roles.includes("owner") &&
    (await OwnerApplication.exists({ applicant: user._id, status: "approved" }))
  )
    user.roles.push("owner");
}
export function currentUser(req, res) {
  res.json({ user: req.user ? account(req.user) : null });
}
export function requireRole(role) {
  return (req, res, next) => {
    if (!req.user)
      return res.status(401).json({ message: "Please sign in again." });
    if (role && !req.user.roles.includes(role))
      return res.status(403).json({ message: "Access denied." });
    next();
  };
}
