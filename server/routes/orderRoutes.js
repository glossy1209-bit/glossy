import { wrap } from "../middleware/session.js";
import rateLimit from "express-rate-limit";
import { protectCustomer } from "../middleware/customerAuth.js";
import { Router } from "express";
import {
  createOrder,
  listOrders,
  updateOrderStatus,
  track,
  mine,
} from "../controllers/orderController.js";
import { protect } from "../middleware/auth.js";
const router = Router();
router.post(
  "/",
  rateLimit({ windowMs: 900000, max: 20 }),
  (req, res, next) =>
    req.headers.authorization ? protectCustomer(req, res, next) : next(),
  wrap(createOrder),
);
router.post(
  "/track",
  rateLimit({ windowMs: 900000, max: 15, skipSuccessfulRequests: true }),
  track,
);
router.get("/mine", protectCustomer, mine);
router.get("/admin", protect, wrap(listOrders));
router.patch("/:id/status", protect, updateOrderStatus);
export default router;
