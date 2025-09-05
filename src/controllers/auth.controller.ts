import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { checkUser } from "../service/Get_Post_API";
import { handleResponse } from "../handler/handler.response";
dotenv.config();
export const login = async (req: any, res: any) => {
  try {
    const user = req.body.USER;
    const password = req.body.PASSWORD;
    if (!user || !password) {
      res.status(400).json({ message: `PLEASE ENTER USER_NAME ANE PASSWORD` });
      return;
    }
    const _res = await checkUser(user, password);
    if (_res.error_code === "03" || _res.error_code === "04") {
      return res.json(
        handleResponse(_res.error_code, 400, _res.error_desc, [])
      );
    }
    if (_res.error_code === "00") {
      const TOKEN = jwt.sign(
        {
          USER: user,
          PASSWORD: password,
        },
        process.env.SECRET_KEY as string,
        {
          expiresIn: "8h",
        }
      );
      return res.json(handleResponse(_res.error_code, 200, _res.error_desc, { TOKEN, DATA_USER_LOGIN: _res.user_data }));
    }
    return res.json(handleResponse("2", 500, "FAIL", []));
  } catch (error) {
    console.log(error);
    return res.json(handleResponse("2", 500, "SERVER_IS_PROBLEM", error));
  }
};
