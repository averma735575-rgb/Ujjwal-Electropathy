import { Settings } from "../models/index.js";
import { ok } from "../utils/response.js";

export async function getSettings(req, res) {
  let settings = await Settings.findOne();
  if (!settings) settings = await Settings.create({});
  return ok(res, settings);
}

export async function updateSettings(req, res) {
  const settings = await Settings.findOneAndUpdate({}, req.body, {
    new: true,
    upsert: true,
    runValidators: true,
    setDefaultsOnInsert: true
  });
  return ok(res, settings, "Settings updated successfully");
}
