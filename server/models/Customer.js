import mongoose from "mongoose";
const customerSchema = new mongoose.Schema(
  {
    version: { type: Number, default: 0 },
    resetHash: { type: String, select: false },
    resetUntil: { type: Date, select: false },
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true },
    phone: { type: String, default: "" },
  },
  { timestamps: true },
);
export default mongoose.model("Customer", customerSchema);
