import { Router, json } from "express";
import { protect } from "../middleware/auth.js";
import { uploadProductImage } from "../controllers/uploadController.js";

const router = Router();
router.post(
  "/product-image",
  protect,
  json({ limit: "12mb" }),
  uploadProductImage,
);
export default router;
