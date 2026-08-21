import { crudRoutes } from "./crudRoutes.js";
import serviceController from "../controllers/serviceController.js";

export default crudRoutes(serviceController, { reorder: true });
