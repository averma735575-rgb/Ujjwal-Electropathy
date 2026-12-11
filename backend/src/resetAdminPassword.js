import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import mongoose from "mongoose";
import Admin from "./models/Admin.js";
import { configureMongoDns } from "./utils/configureMongoDns.js";

dotenv.config();
configureMongoDns();

const { MONGO_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

if (!MONGO_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error("Set MONGO_URI, ADMIN_EMAIL, and ADMIN_PASSWORD before running this command.");
  process.exit(1);
}

async function resetAdminPassword() {
  await mongoose.connect(MONGO_URI);

  try {
    const email = ADMIN_EMAIL.trim().toLowerCase();
    const password = await bcrypt.hash(ADMIN_PASSWORD, 12);

    await Admin.findOneAndUpdate(
      { email },
      { name: "Ujjwal Admin", email, password, role: "admin" },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );

    console.log("Admin password updated successfully.");
  } finally {
    await mongoose.disconnect();
  }
}

resetAdminPassword().catch((error) => {
  console.error("Admin password update failed:", error.message);
  process.exitCode = 1;
});
