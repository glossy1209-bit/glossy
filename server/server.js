import "dotenv/config";
import app from "./app.js";
import ensureAdmin from "./scripts/ensureAdmin.js";
import connectDB from "./config/db.js";
if (
  !process.env.JWT_SECRET ||
  process.env.JWT_SECRET.length < 48 ||
  process.env.JWT_SECRET.startsWith("replace_")
)
  throw Error("Set a random JWT_SECRET of at least 48 characters");
if (
  process.env.NODE_ENV === "production" &&
  (!process.env.CLIENT_URL ||
    process.env.CLIENT_URL.split(",").some(
      (url) => !url.startsWith("https://"),
    ))
)
  throw Error("Set HTTPS client origins");
const PORT = process.env.PORT || 5000;
connectDB()
  .then(ensureAdmin)
  .then(() => app.listen(PORT, () => console.log(`API running on ${PORT}`)))
  .catch((err) => {
    console.error(
      "Startup failed. Check database and owner settings.",
      err.name,
    );
    process.exit(1);
  });
