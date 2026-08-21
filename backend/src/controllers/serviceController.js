import { Service } from "../models/index.js";
import { crudFactory } from "./crudFactory.js";

export default crudFactory(Service, {
  publicFilter: { active: true },
  sort: { order: 1, createdAt: -1 },
  searchFields: ["name", "shortDescription"]
});
