import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";
import { checkUser } from "../service/Get_Post_API";
import { handleResponse } from "../handler/handler.response";

interface AuthRequest extends Request {
  payload?: any;
  authorization?: string[];
}
interface JwtPayload {
  USER: string;
  PASSWORD: string;
  [key: string]: any;
}

const verifyToken = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const token = req.headers["authorization"];
    if (!token) {
      return res.json(handleResponse("1", 401, "NOT_AUTHORIZATION", []));
    }
    const tokenSplit = token.split(" ");
    if (tokenSplit[0] !== "LVB" || !tokenSplit[1]) {
      return res.json(handleResponse("1", 403, "INVALID_TOKEN", []));
    }
    const userAuthData = jwt.verify(tokenSplit[1], process.env.SECRET_KEY as string) as JwtPayload;

    if (!userAuthData.USER) {
      return res.json(handleResponse("1", 401, "ACCESS_TOKEN_EXPIRED", []));
    }
    const check_user = await checkUser(userAuthData.USER, userAuthData.PASSWORD);
    const findUser = { ...check_user.user_data };

    if (req.authorization) {
      const isAuthorized = req.authorization.includes(findUser.ROLE_ID);
      if (!isAuthorized) {
        return res.json(handleResponse("1", 401, "NOT_AUTHORIZATION", []));
      }
    }
    req.payload = findUser;
    next();
  } catch (err) {
    return res.status(500).json(handleResponse("2", 500, "Internal Server Error", err));
  }
};

export default verifyToken;
