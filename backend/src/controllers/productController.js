import { Product } from "../models/index.js";
import { crudFactory } from "./crudFactory.js";

export default crudFactory(Product, {
  publicFilter: { active: true },
  sort: { createdAt: -1 },
  searchFields: ["name", "description", "sku", "tags"]
});
