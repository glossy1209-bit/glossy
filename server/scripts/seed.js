import "dotenv/config";
import mongoose from "mongoose";
import ensureAdmin from "./ensureAdmin.js";
import connectDB from "../config/db.js";

import Product from "../models/Product.js";
const products = [
  {
    name: "Cherry Bead Phone Charm",
    description:
      "A playful cherry-and-leaf beaded charm for your everyday essentials.",
    category: "Charms",
    price: 249,
    stock: 12,
    image: "/products/cherry-bead-chain.webp",
    badge: "Best seller",
    featured: true,
  },
  {
    name: "Mini Tulip Bouquet Charm",
    description:
      "Translucent pink and lilac flowers gathered into a tiny bouquet charm.",
    category: "Keychains",
    price: 349,
    stock: 8,
    image: "/products/flower-bouquet-charm.webp",
    badge: "Handmade",
    featured: true,
  },
  {
    name: "Little Flower Car Charm",
    description:
      "A colourful miniature flower bouquet charm for your bag or keys.",
    category: "Charms",
    price: 299,
    stock: 10,
    image: "/products/car-flower-charm.webp",
    badge: "Cute pick",
  },
  {
    name: "Blue Glass Flower Bottle",
    description: "A tiny clear bottle holding delicate blue glass flowers.",
    category: "Handmade",
    price: 399,
    stock: 6,
    image: "/products/mini-blue-bouquet.webp",
    badge: "Tiny treasure",
    featured: true,
  },
  {
    name: "Ruby Bead Chain Charm",
    description:
      "Red tubular beads and golden links arranged in a statement charm.",
    category: "Accessories",
    price: 279,
    stock: 9,
    image: "/products/red-beaded-charm.webp",
    badge: "Handmade",
  },
  {
    name: "Cherry Lip Gloss Charm",
    description:
      "A cherry-inspired beaded accessory to dress up your lip gloss.",
    category: "Charms",
    price: 229,
    stock: 15,
    image: "/products/cherry-lipgloss-charm.webp",
    badge: "Fan favourite",
  },
  {
    name: "Floral Phone Charm",
    description: "A miniature pastel flower bouquet charm with golden details.",
    category: "Keychains",
    price: 329,
    stock: 8,
    image: "/products/floral-phone-charm.webp",
    badge: "Handmade",
  },
  {
    name: "Pearl Bow Keychain",
    description:
      "A bright pink bow finished with glossy pearl beads and a gold-tone ring.",
    category: "Beads keychains",
    price: 399,
    stock: 7,
    image: "/products/pearl-bow-keychain.webp",
    badge: "Giftable",
    featured: true,
  },
  {
    name: "Burgundy Hand-knit Scarf",
    description:
      "A cosy deep burgundy scarf with a chunky handmade knit texture.",
    category: "Handmade",
    price: 899,
    stock: 5,
    image: "/products/burgundy-hand-knit-scarf.webp",
    badge: "Cozy favourite",
  },
  {
    name: "Satin Flower Bouquet",
    description:
      "A statement bouquet of soft blush satin flowers with pearl centres.",
    category: "Bouquets",
    price: 1199,
    stock: 4,
    image: "/products/satin-flower-bouquet.webp",
    badge: "Special piece",
    featured: true,
  },
];
try {
  await connectDB();
  await ensureAdmin();
  if ((await Product.countDocuments()) === 0)
    await Product.insertMany(products);
  console.log(`Admin ready. Product seed checked.`);
} catch (e) {
  console.error("Seed failed. Check owner and database settings.", e.name);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
