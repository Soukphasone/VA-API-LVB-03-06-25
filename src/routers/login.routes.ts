import { Express } from "express";
import * as controller from "../controllers/auth.controller";

export const login = (app: Express) => {
  app.post("/login", controller.login);
};
