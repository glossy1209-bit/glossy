import mongoose from "mongoose";
const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    category: {
      type: String,
      enum: [
        "Crochet keychains",
        "Pipe cleaner keychains",
        "Beads keychains",
        "Resin keychains",
        "Nikah namas",
        "Birthday hampers",
        "Snack books",
        "Bouquets",
        "Charms",
        "Keychains",
        "Accessories",
        "Handmade",
      ],
      default: "Accessories",
    },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, default: 0, min: 0 },
    image: { type: String, required: true },
    badge: { type: String, default: "Handmade" },
    featured: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);
export default mongoose.model("Product", productSchema);
