import { About } from "../models/index.js";
import { ok } from "../utils/response.js";

export async function getAbout(req, res) {
  let about = await About.findOne({ active: true });
  if (!about) about = await About.findOne();
  return ok(res, about || {});
}

export async function updateAbout(req, res) {
  let about = await About.findOne();
  if (about) {
    about = await About.findByIdAndUpdate(about._id, req.body, { new: true, runValidators: true });
  } else {
    about = await About.create(req.body);
  }
  return ok(res, about, "About Us updated successfully");
}
