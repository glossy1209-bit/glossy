import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { randomBytes, createHash } from "node:crypto";
import { Router } from "express";
import rateLimit from "express-rate-limit";
import {
  account,
  owner,
  protectRole,
  strong,
  validEmail,
  wrap,
} from "../middleware/session.js";

const digest = (s) => createHash("sha256").update(s).digest("hex");
const emailOf = (req) =>
  typeof req.body?.email === "string"
    ? req.body.email.trim().toLowerCase()
    : "";
const invalid = {
  message: "Use at least 15 characters and no more than 72 UTF-8 bytes.",
};
const fallback = bcrypt.hashSync(randomBytes(24).toString("hex"), 12);
const limit = (max, extra = {}) =>
  rateLimit({
    windowMs: 900000,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many attempts. Try again in 15 minutes." },
    ...extra,
  });
const profile = (u) => ({
  id: u._id,
  email: u.email,
  name: u.name,
  phone: u.phone,
});
const rotation = (password) => ({
  $set: { password },
  $inc: { version: 1 },
  $unset: { resetHash: 1, resetUntil: 1 },
});
export function authRouter(role) {
  const router = Router(),
    Model = account(role),
    guard = protectRole(role);
  const allowed = (email) =>
    validEmail(email) && (role !== "admin" || email === owner());
  const issue = (u, res) =>
    res.json({
      [role]: profile(u),
      token: jwt.sign(
        { id: u._id.toString(), role, v: u.version },
        process.env.JWT_SECRET,
        { issuer: "glossy", expiresIn: role === "admin" ? "2h" : "24h" },
      ),
    });
  router.use(limit(180));
  router.post(
    "/login",
    limit(20, { skipSuccessfulRequests: true }),
    limit(6, {
      keyGenerator: (req) => digest(emailOf(req)),
      skipSuccessfulRequests: true,
    }),
    wrap(async (req, res) => {
      const email = emailOf(req),
        password = req.body?.password;
      const user = allowed(email) ? await Model.findOne({ email }) : null;
      const ok =
        typeof password === "string" &&
        password.length <= 256 &&
        (await bcrypt.compare(password, user?.password || fallback));
      if (!ok || !user)
        return res.status(401).json({ message: "Invalid email or password" });
      issue(user, res);
    }),
  );
  if (role === "customer") {
    router.post(
      "/register",
      limit(12),
      wrap(async (req, res) => {
        const { password, name, phone = "" } = req.body || {},
          email = emailOf(req);
        if (!strong(password)) return res.status(400).json(invalid);
        if (
          !validEmail(email) ||
          typeof name !== "string" ||
          !name.trim() ||
          name.length > 100 ||
          typeof phone !== "string" ||
          (phone && !/^\d{10}$/.test(phone))
        )
          return res
            .status(400)
            .json({ message: "Check your account details." });
        try {
          const user = await Model.create({
            email,
            name,
            phone,
            password: await bcrypt.hash(password, 12),
          });
          issue(user, res.status(201));
        } catch (e) {
          if (e.code !== 11000) throw e;
          res
            .status(409)
            .json({
              message:
                "Unable to register. Try signing in or recovering your account.",
            });
        }
      }),
    );
    router.get(
      "/me",
      guard,
      wrap(async (req, res) =>
        res.json({ customer: profile(await Model.findById(req.customer.id)) }),
      ),
    );
  }
  router.post(
    "/change",
    guard,
    limit(6, { keyGenerator: (req) => req[role].id }),
    wrap(async (req, res) => {
      const { current, password } = req.body || {};
      if (!strong(password) || current === password)
        return res
          .status(400)
          .json({ message: "Choose a different password. " + invalid.message });
      const u = await Model.findById(req[role].id);
      if (
        !u ||
        u.version !== req[role].v ||
        typeof current !== "string" ||
        !(await bcrypt.compare(current, u.password))
      )
        return res
          .status(401)
          .json({ message: "Check your current password or sign in again." });
      const result = await Model.updateOne(
        { _id: u._id, password: u.password },
        rotation(await bcrypt.hash(password, 12)),
      );
      res.sendStatus(result.modifiedCount ? 204 : 409);
    }),
  );
  router.post(
    "/logout",
    guard,
    wrap(async (req, res) => {
      await Model.updateOne({ _id: req[role].id }, { $inc: { version: 1 } });
      res.sendStatus(204);
    }),
  );
  router.post(
    "/forgot",
    limit(10),
    limit(3, { keyGenerator: (req) => digest(emailOf(req)) }),
    wrap(async (req, res) => {
      const email = emailOf(req);
      const { RESEND_API_KEY, MAIL_FROM, CLIENT_URL } = process.env;
      if (!RESEND_API_KEY || !MAIL_FROM || !CLIENT_URL)
        return res
          .status(503)
          .json({
            message:
              "Email recovery is not configured. Contact the store owner.",
          });
      const origin = new URL(CLIENT_URL.split(",")[0].trim());
      if (origin.protocol !== "https:" && origin.hostname !== "localhost")
        return res.sendStatus(503);
      res
        .status(202)
        .json({
          message:
            "If the account exists, check your email for a link valid for 15 minutes.",
        });
      if (!allowed(email)) return;
      try {
        const token = randomBytes(32).toString("hex");
        const result = await Model.updateOne(
          { email },
          {
            $set: {
              resetHash: digest(token),
              resetUntil: new Date(Date.now() + 900000),
            },
          },
        );
        if (!result.matchedCount) return;
        const response = await fetch("https://api.resend.com/emails", {
          method: "POST",
          signal: AbortSignal.timeout(10000),
          headers: {
            Authorization: "Bearer " + RESEND_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: MAIL_FROM,
            to: [email],
            subject: "The Glossy Chain · Reset your " + role + " password",
            text:
              "Use this one-time link within 15 minutes to choose a new password. If you did not request it, ignore this email.\n\n" +
              origin.origin +
              "/password/" +
              role +
              "/reset#" +
              token,
          }),
        });
        if (!response.ok) throw Error();
      } catch {
        console.error("Password recovery delivery failed");
      }
    }),
  );
  router.post(
    "/reset",
    limit(10),
    wrap(async (req, res) => {
      const { token, password } = req.body || {};
      if (!strong(password)) return res.status(400).json(invalid);
      const query = {
        resetHash:
          typeof token === "string" && /^[a-f0-9]{64}$/.test(token)
            ? digest(token)
            : "invalid",
        resetUntil: { $gt: new Date() },
        ...(role === "admin" ? { email: owner() } : {}),
      };
      const fail = () =>
        res
          .status(400)
          .json({ message: "Invalid or expired link. Request a new one." });
      if (!(await Model.exists(query))) return fail();
      const hashed = await bcrypt.hash(password, 12);
      query.resetUntil = { $gt: new Date() };
      const result = await Model.updateOne(query, rotation(hashed));
      if (!result.modifiedCount) return fail();
      res.sendStatus(204);
    }),
  );
  return router;
}
