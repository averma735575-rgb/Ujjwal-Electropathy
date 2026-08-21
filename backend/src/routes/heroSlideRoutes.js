import { crudRoutes } from "./crudRoutes.js";
import heroSlideController from "../controllers/heroSlideController.js";

export default crudRoutes(heroSlideController, { reorder: true });
