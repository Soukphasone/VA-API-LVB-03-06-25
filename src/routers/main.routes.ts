import { Express } from "express";
import * as controller from "../controllers/mainn.controller";
import verifyToken from "../middlewares/auth";

export const main = (app: Express) => {
  app.post("/customer-account", verifyToken, controller.Get_Customer_Account);
  app.post("/services", verifyToken, controller.Get_Service);
  app.post("/service-register", verifyToken, controller.Get_Service_Register);
  app.post("/map-va-insert", verifyToken, controller.Map_VA_Insert);
  app.post("/delete-map-va", verifyToken, controller.Delete_List_Add_Map);
  app.post("/register-va", verifyToken, controller.VA_Register);
  app.post("/update-va", verifyToken, controller.VA_Update);
  app.post("/delete-va", verifyToken, controller.VA_Delete);
  app.post("/customer-list", verifyToken, controller.VA_Customer_List);
};
