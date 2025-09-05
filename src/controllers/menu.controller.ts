import { menuList } from "../service/Get_Post_API";
import { handleResponse } from "../handler/handler.response";
export const menu = async (req: any, res: any) => {
    try {
        const _res = await menuList(req.body.ROLE)
        return res.json(_res);
    } catch (error) {
        console.log(error);
        return res
            .status(500)
            .json(handleResponse("2", 500, "SERVER_IS_PROBLEM", error));
    }
};
