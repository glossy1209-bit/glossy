import bcrypt from "bcryptjs";
import Admin from "../models/Admin.js";
import { strong, owner, validEmail } from "../middleware/session.js";
export default async function ensureAdmin() {
  const email = owner();
  if (!validEmail(email)) throw Error("Configure ADMIN_EMAIL");
  if (await Admin.exists({ email })) return;
  const password = process.env.ADMIN_PASSWORD;
  if (!strong(password))
    throw Error(
      "Set an initial ADMIN_PASSWORD with 15+ characters and at most 72 UTF-8 bytes",
    );
  await Admin.updateOne(
    { email },
    {
      $setOnInsert: {
        email,
        password: await bcrypt.hash(password, 12),
        name: "Store Admin",
        version: 0,
      },
    },
    { upsert: true },
  );
}
