import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";
import Customer from "../models/Customer.js";
export const owner = () => process.env.ADMIN_EMAIL?.trim().toLowerCase();
export const validEmail = (s) =>
  typeof s === "string" &&
  s.length <= 254 &&
  /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(s);
export const strong = (s) =>
  typeof s === "string" &&
  s.trim().length >= 15 &&
  Buffer.byteLength(s) <= 72 &&
  !s.startsWith("replace_with");
export const account = (role) => (role === "admin" ? Admin : Customer);
export function protectRole(role) {
  return async (req, res, next) => {
    try {
      const auth = req.headers.authorization;
      if (!auth?.startsWith("Bearer ")) throw Error();
      const data = jwt.verify(auth.slice(7), process.env.JWT_SECRET, {
        algorithms: ["HS256"],
        issuer: "glossy",
      });
      if (data.role !== role)
        return res.status(403).json({ message: "Access denied" });
      const user = await account(role)
        .findById(data.id)
        .select("email version");
      if (
        !user ||
        data.v !== user.version ||
        (role === "admin" && user.email !== owner())
      )
        throw Error();
      req[role] = data;
    } catch {
      return res.status(401).json({ message: "Please sign in again." });
    }
    next();
  };
}
export const wrap = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
