import Product from "../models/Product.js";
export async function listProducts(req, res) {
  const products = await Product.find({ active: true }).sort({
    featured: -1,
    createdAt: -1,
  });
  res.json(products);
}
export async function listAllProducts(req, res) {
  res.json(await Product.find().sort({ createdAt: -1 }));
}
export async function createProduct(req, res) {
  const p = await Product.create(clean(req.body));
  res.status(201).json(p);
}
export async function updateProduct(req, res) {
  const p = await Product.findByIdAndUpdate(
    req.params.id,
    { $set: clean(req.body) },
    { new: true, runValidators: true },
  );
  if (!p) return res.status(404).json({ message: "Product not found" });
  res.json(p);
}
export async function deleteProduct(req, res) {
  const p = await Product.findByIdAndUpdate(
    req.params.id,
    { active: false },
    { new: true },
  );
  if (!p) return res.status(404).json({ message: "Product not found" });
  res.json({ message: "Product hidden from store" });
}

function clean(body) {
  const data = {};
  for (const key of [
    "name",
    "description",
    "category",
    "price",
    "stock",
    "image",
    "badge",
    "featured",
    "active",
  ]) {
    const value = body?.[key];
    if (value === undefined) continue;
    if (
      ["price", "stock"].includes(key)
        ? !Number.isSafeInteger(value) || value < 0
        : ["active", "featured"].includes(key)
          ? typeof value !== "boolean"
          : typeof value !== "string" || value.length > 2000
    )
      throw Object.assign(Error(), { status: 400 });
    data[key] = value;
  }
  if (
    data.image &&
    !/^\/products\/[a-zA-Z0-9_.-]+$/.test(data.image) &&
    !data.image.startsWith(
      "https://res.cloudinary.com/" +
        process.env.CLOUDINARY_CLOUD_NAME +
        "/image/upload/",
    )
  )
    throw Object.assign(Error(), { status: 400 });
  return data;
}
