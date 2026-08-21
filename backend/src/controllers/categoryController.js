import { Category } from "../models/index.js";
import { crudFactory } from "./crudFactory.js";

export default crudFactory(Category, {
  publicFilter: { active: true },
  sort: { order: 1, name: 1 },
  searchFields: ["name", "description"]
});
