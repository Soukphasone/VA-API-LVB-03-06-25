import http from "http";
import Express from "express";
import Cors from "cors";
import dotenv from "dotenv";
import { main } from "./src/routers/main.routes";
import { menu } from "./src/routers/menu.routes";
import { login } from "./src/routers/login.routes";
dotenv.config();

const app = Express();
const server = http.createServer(app);
const port = parseInt(process.env.PORT || "", 10);

app.use(Express.json());
app.use(Express.urlencoded({ extended: true }));
app.use(Cors({ origin: true }));

login(app);
main(app);
menu(app);

app.get("/", (req: any, res: any) => {
  res.send("HI EVERYONE");
});

server.listen(port, "0.0.0.0", () => {
  console.log("--- server ---");
  console.log(`--- http://localhost:${port} ---`);
});
