import { crudRoutes } from "./crudRoutes.js";
import doctorController from "../controllers/doctorController.js";

export default crudRoutes(doctorController, { reorder: true });
