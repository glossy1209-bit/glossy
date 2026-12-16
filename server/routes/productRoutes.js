import { wrap } from "../middleware/session.js";
import { Router } from "express";
import {
  listProducts,
  listAllProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/productController.js";
import { protect } from "../middleware/auth.js";
const router = Router();
router.get("/", wrap(listProducts));
router.get("/admin/all", protect, wrap(listAllProducts));
router.post("/", protect, wrap(createProduct));
router.put("/:id", protect, wrap(updateProduct));
router.delete("/:id", protect, wrap(deleteProduct));
export default router;
