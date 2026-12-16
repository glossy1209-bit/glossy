import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";

import authRoutes from "./routes/authRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import customerAuthRoutes from "./routes/customerAuthRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";

const app = express();
const hops = Number(process.env.TRUST_PROXY_HOPS || 0);
if (!Number.isInteger(hops) || hops < 0 || hops > 5)
  throw Error("Invalid proxy configuration");
app.set("trust proxy", hops);
app.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
app.use(helmet());
app.use(
  cors({
    origin: (process.env.CLIENT_URL || "http://localhost:5173")
      .split(",")
      .map((x) => x.trim()),
    credentials: false,
  }),
);
app.use((req, res, next) => {
  if (
    ["POST", "PUT", "PATCH"].includes(req.method) &&
    !req.is("application/json")
  )
    return res.sendStatus(415);
  next();
});
app.use("/api/uploads", rateLimit({ windowMs: 900000, max: 30 }));
app.use(
  express.json({
    limit: "32kb",
    type: (req) =>
      !req.path.startsWith("/api/uploads/") && req.is("application/json"),
  }),
);
app.use(morgan(":method :status :response-time ms"));

app.use("/api/auth", authRoutes);
app.use("/api/customers/auth", customerAuthRoutes);
app.use("/api/uploads", uploadRoutes);
app.use(
  "/api/products",
  rateLimit({ windowMs: 60000, max: 240 }),
  productRoutes,
);
app.use(
  "/api/orders",
  rateLimit({ windowMs: 15 * 60 * 1000, max: 600 }),
  orderRoutes,
);
app.get("/api/health", (req, res) =>
  res.json({ status: "ok", service: "theglossychain-api" }),
);
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (
    err.status === 413 ||
    err.status === 400 ||
    ["ValidationError", "CastError"].includes(err.name)
  )
    return res
      .status(err.status === 413 ? 413 : 400)
      .json({ message: "Invalid request or file size." });
  console.error("Request failed", err.name);
  res.status(500).json({ message: "Something went wrong on the server" });
});

export default app;
