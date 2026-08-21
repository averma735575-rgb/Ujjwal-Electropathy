import { HeroSlide } from "../models/index.js";
import { crudFactory } from "./crudFactory.js";

export default crudFactory(HeroSlide, {
  publicFilter: { active: true },
  sort: { order: 1, createdAt: -1 },
  searchFields: ["title", "highlight"]
});
