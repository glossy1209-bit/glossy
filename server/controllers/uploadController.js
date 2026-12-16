import cloudinary, { isCloudinaryConfigured } from "../config/cloudinary.js";

export async function uploadProductImage(req, res) {
  if (!isCloudinaryConfigured()) {
    return res
      .status(503)
      .json({
        message:
          "Cloudinary is not configured. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.",
      });
  }
  const { image } = req.body || {};
  if (
    typeof image !== "string" ||
    !/^data:image\/(jpeg|png|webp);base64,[a-zA-Z0-9+/]+={0,2}$/.test(image) ||
    Buffer.byteLength(image.split(",")[1], "base64") > 8388608
  ) {
    return res.status(400).json({ message: "Choose a valid image file." });
  }
  try {
    const result = await cloudinary.uploader.upload(image, {
      folder: process.env.CLOUDINARY_FOLDER || "the-glossy-chain/products",
      resource_type: "image",
      allowed_formats: ["png", "jpg", "jpeg", "webp"],
      transformation: [{ quality: "auto", fetch_format: "auto" }],
    });
    return res
      .status(201)
      .json({ url: result.secure_url, publicId: result.public_id });
  } catch (error) {
    console.error("Cloudinary upload failed");
    return res
      .status(502)
      .json({
        message:
          "Image upload failed. Check your Cloudinary credentials and try again.",
      });
  }
}
