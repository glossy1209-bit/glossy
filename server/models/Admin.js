import mongoose from "mongoose";
const adminSchema = new mongoose.Schema(
  {
    version: { type: Number, default: 0 },
    resetHash: { type: String, select: false },
    resetUntil: { type: Date, select: false },
    name: { type: String, default: "Store Admin" },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
  },
  { timestamps: true },
);
export default mongoose.model("Admin", adminSchema);
