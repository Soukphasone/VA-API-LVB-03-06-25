import { Express } from "express";
import * as controller from "../controllers/menu.controller";
import verifyToken from "../middlewares/auth";

export const menu = (app: Express) => {
  app.post("/menu", controller.menu);
};
