import { Elysia } from "elysia";
import { level1Controller } from "../controllers/level1Controller";
import { level2Controller } from "../controllers/level2Controller";
import { level3Controller } from "../controllers/level3Controller";
import { level4Controller } from "../controllers/level4Controller";

// Main router that combines all level controllers
export const mainRouter = (app: Elysia) => {
  // Apply all level controllers to the app
  level1Controller(app);
  level2Controller(app);
  level3Controller(app);
  level4Controller(app);

  return app;
};