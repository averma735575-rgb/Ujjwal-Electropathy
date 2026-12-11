import { Doctor } from "../models/index.js";
import { crudFactory } from "./crudFactory.js";

export default crudFactory(Doctor, {
  publicFilter: { active: { $ne: false } },
  sort: { order: 1, createdAt: -1 },
  searchFields: ["name", "specialization", "qualification"]
});
