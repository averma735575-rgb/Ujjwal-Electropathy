import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { Admin } from "../models/index.js";
import { ok, fail } from "../utils/response.js";

export async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) return fail(res, "Email and password are required", 400);

  const admin = await Admin.findOne({ email: email.toLowerCase().trim() });
  if (!admin || !(await bcrypt.compare(password, admin.password))) {
    return fail(res, "Invalid credentials", 401);
  }

  const token = jwt.sign({ id: admin._id, role: admin.role }, process.env.JWT_SECRET, {
    expiresIn: "8h"
  });

  return ok(res, {
    token,
    user: { id: admin._id, name: admin.name, email: admin.email, role: admin.role }
  }, "Login successful");
}

export async function me(req, res) {
  const admin = await Admin.findById(req.user.id).select("-password");
  if (!admin) return fail(res, "Admin not found", 404);
  return ok(res, admin);
}
