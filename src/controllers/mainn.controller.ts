import oracleDB from "oracledb";
import { execute_procedure } from "../service/service";
import { handleResponse } from "../handler/handler.response";
import {
  DELETE_MAP_VA,
  GET_CUSTOMER_ACCOUNT,
  GET_SERVICE,
  GET_SERVICE_REGISTER,
  MAP_VA_INSERT,
  VA_AUTHORIZE_STATUS,
  VA_CUSTOMER_LIST,
  VA_DELETE,
  VA_REGISTER,
  VA_UPDATE,
} from "../util/statement";
import dotenv from "dotenv";
dotenv.config();
export async function Get_Customer_Account(req: any, res: any) {
  try {
    const bind_data = {
      P_CIF: req.body.CIF,
      V_CURSOR: { dir: oracleDB.BIND_OUT, type: oracleDB.CURSOR },
    };
    const _res = await execute_procedure(GET_CUSTOMER_ACCOUNT, bind_data);
    const merged: Record<
      string,
      {
        CIF: string;
        AC_NAME: string;
        ACCOUNT_DETAILS: Array<{
          ACCOUNT_NUMBER: string;
          CCY: string;
        }>;
      }
    > = {};
    _res.data.forEach(
      (account: {
        CUST_NO: string;
        AC_DESC: string;
        CUST_AC_NO: string;
        CCY: string;
      }) => {
        const key = `${account.CUST_NO}_${account.AC_DESC}`;
        if (!merged[key]) {
          merged[key] = {
            CIF: account.CUST_NO,
            AC_NAME: account.AC_DESC,
            ACCOUNT_DETAILS: [],
          };
        }
        merged[key].ACCOUNT_DETAILS.push({
          ACCOUNT_NUMBER: account.CUST_AC_NO,
          CCY: account.CCY,
        });
      }
    );
    return res.json(
      handleResponse(
        _res.error,
        _res.statusCode,
        _res.message,
        Object.values(merged)
      )
    );
  } catch (err) {
    return handleResponse("2", 500, "error", err);
  }
}
export const Get_Service = async (req: any, res: any) => {
  try {
    const bind_data_A = {
      V_CURSOR: { dir: oracleDB.BIND_OUT, type: oracleDB.CURSOR },
    };
    const bind_data_B = {
      P_USER_ID: req.body.USER_ID,
      V_CURSOR: { dir: oracleDB.BIND_OUT, type: oracleDB.CURSOR },
    };
    const res_A = await execute_procedure(GET_SERVICE, bind_data_A);
    const res_B = await execute_procedure(GET_SERVICE_REGISTER, bind_data_B);
    const idsInB = new Set(
      res_B.data.map((item: { SERVICE_PROFILE: any }) => item.SERVICE_PROFILE)
    );
    const _res = res_A.data.filter(
      (item: { SERVICE_PROFILE: any }) => !idsInB.has(item.SERVICE_PROFILE)
    );
    return res.json(handleResponse(res_B.error, res_B.statusCode, res_B.message, _res));
  } catch (err) {
    return res.json(handleResponse("2", 500, "FAIL", err));
  }
};
export async function Get_Service_Register(req: any, res: any) {
  try {
    const bind_data = {
      P_USER_ID: req.body.USER_ID,
      V_CURSOR: { dir: oracleDB.BIND_OUT, type: oracleDB.CURSOR },
    };
    const _res = await execute_procedure(GET_SERVICE_REGISTER, bind_data);
    return res.json(_res);

  } catch (err) {
    return res.json(handleResponse("2", 500, "FAIL", err));

  }
}
export async function Map_VA_Insert(req: any, res: any) {
  try {
    const data = req.body;
    if (!data || data.DATA.length === 0) {
      return handleResponse("2", 400, "No data provided for insertion", []);
    }
    const check = data.DATA.length;
    const bind_data: oracleDB.BindParameters = {
      P_USER_ID: data.USER_ID,
      P_RECORDS: {
        type: "MAP_VA_TAB",
        val: check > 1 ? data.DATA : null,
        dir: oracleDB.BIND_IN,
      },
      P_SINGLE_RECORD: {
        type: "MAP_VA_REC",
        val: check === 1 ? data.DATA[0] : null,
        dir: oracleDB.BIND_IN,
      },
      P_INSERT_OPTION: {
        type: oracleDB.STRING,
        val: check > 1 ? "BULK" : "SINGLE",
        dir: oracleDB.BIND_IN,
      },
      V_CURSOR: {
        type: oracleDB.CURSOR,
        dir: oracleDB.BIND_OUT,
      },
    };
    const _res = await execute_procedure(MAP_VA_INSERT, bind_data);
    return res.status(200).json(_res);
  } catch (err) {
    return handleResponse("2", 500, "error", err);
  }
}
export async function Delete_List_Add_Map(req: any, res: any) {
  try {
    const bind_data = {
      P_IDS: {
        dir: oracleDB.BIND_IN,
        type: "MAP_VA",
        val: req.body.IDS,
      },
      V_CURSOR: { dir: oracleDB.BIND_OUT, type: oracleDB.CURSOR },
    };
    const _res = await execute_procedure(DELETE_MAP_VA, bind_data);
    if (_res.data.length > 0) {
      return res.json(_res);
    }
    return res.json(handleResponse("2", 500, "FAIL", []));
  } catch (err) {
    return res.json(handleResponse("2", 500, "FAIL", err));
  }
}
export async function VA_Register(req: any, res: any) {
  try {
    const data = req.body;
    const check_data = {
      P_BRANCH: "",
      P_STATUS: "",
      P_DATE_FROM: "",
      P_DATE_TO: "",
      V_CURSOR: { dir: oracleDB.BIND_OUT, type: oracleDB.CURSOR },
    };
    const customer_list = await execute_procedure(VA_CUSTOMER_LIST, check_data);
    const check = customer_list.data.some(
      (item: { SERVICEPROFILE: string; ACCTNO: string }) =>
        item.SERVICEPROFILE === data.SERVICE_PROFILE ||
        item.ACCTNO === data.ACCOUNT_NUMBER
    );
    if (check) {
      res.json(
        handleResponse("1", 409, "This account is already registered", [])
      );
      return
    }
    const bind_data = {
      P_ACCOUNT_NUMBER: data.ACCOUNT_NUMBER,
      P_ACCOUNT_NAME: data.ACCOUNT_NAME,
      P_ALIAS_TYPE: data.ALIAS_TYPE,
      P_CIF: data.CIF,
      P_CUSTOMER_NAME: data.CUSTOMER_NAME,
      P_USER_CREATE: req.payload.EMPNAME,
      P_BRANCE_CREATE: data.BRANCE_CREATE,
      P_SERVICE_ID: data.SERVICE_ID,
      P_API_TYPE: data.API_TYPE,
      P_CCY: data.CCY,
      P_SERVICE_PROFILE: data.SERVICE_PROFILE,
      P_DATE_INSERT: new Date(),
      V_CURSOR: { dir: oracleDB.BIND_OUT, type: oracleDB.CURSOR },
    };
    const _res = await execute_procedure(VA_REGISTER, bind_data);
    if (_res.data) {
      return res.json(_res);
    }
    return res.json(handleResponse("2", 500, "FAIL", []));

  } catch (err) {
    return res.json(handleResponse("2", 500, "FAIL", []));
  }
}
export async function VA_Update(req: any, res: any) {
  try {
    const data = req.body
    if (data.ID) {
      const check_data = {
        P_BRANCH: "",
        P_STATUS: "",
        P_DATE_FROM: "",
        P_DATE_TO: "",
        V_CURSOR: { dir: oracleDB.BIND_OUT, type: oracleDB.CURSOR },
      };
      const customer_list = await execute_procedure(
        VA_CUSTOMER_LIST,
        check_data
      );
      const check_a = customer_list.data.some(
        (item: {
          ID: number;
          CIF: string;
          ACCTNO: string;
          ALIAS_TYPE: number;
        }) =>
          item.CIF === data.CIF &&
          item.ACCTNO === data.ACCOUNT_NUMBER &&
          item.ALIAS_TYPE === data.ALIAS_TYPE &&
          item.ID === data.ID
      );
      const check_b = customer_list.data.some(
        (item: { ID: number; CIF: string }) =>
          item.CIF === data.CIF && item.ID !== data.ID
      );
      if (check_a || check_b) {
        return res.json(handleResponse("1", 409, "This account is already", []));
      }
      const bind_data = {
        P_ID: data.ID,
        P_ACCOUNT_NUMBER: data.ACCOUNT_NUMBER,
        P_ACCOUNT_NAME: data.ACCOUNT_NAME,
        P_ALIAS_TYPE: data.ALIAS_TYPE,
        P_CIF: data.CIF,
        P_CUSTOMER_NAME: data.CUSTOMER_NAME,
        P_DATE_EDIT: new Date(),
        P_USER_EDIT: req.payload.EMPNAME,
        P_CCY: data.CCY,
        V_CURSOR: { dir: oracleDB.BIND_OUT, type: oracleDB.CURSOR },
      };
      const _res_up = await execute_procedure(VA_UPDATE, bind_data);
      if (_res_up.data.length > 0) {
        return res.json(_res_up);
      }
      return res.json(handleResponse("2", 500, "FAIL", []));
    } else if (data.IDS) {
      const bind_data = {
        P_ID: {
          dir: oracleDB.BIND_IN,
          type: "MAP_VA",
          val: data.IDS,
        },
        P_STATUS: data.STATUS,
        P_USER_APPROVE: data.USER_APPROVE,
        P_DATE_APPROVE: new Date(),
        V_CURSOR: { dir: oracleDB.BIND_OUT, type: oracleDB.CURSOR },
      };
      const _res_au = await execute_procedure(VA_AUTHORIZE_STATUS, bind_data);
      if (_res_au.data.length > 0) {
        return res.json(_res_au);
      }
      return res.json(handleResponse("2", 500, "FAIL", []));
    }
  } catch (err) {
    return res.json(handleResponse("2", 500, "FAIL", []));
  }
}
export async function VA_Delete(req: any, res: any) {
  try {
    const bind_data = {
      P_ID: {
        dir: oracleDB.BIND_IN,
        type: "MAP_VA",
        val: req.body.IDS,
      },
      V_CURSOR: { dir: oracleDB.BIND_OUT, type: oracleDB.CURSOR },
    };
    const _res = await execute_procedure(VA_DELETE, bind_data);
    if (_res.data.length > 0) {
      return res.json(_res)
    }
    return res.json(handleResponse("2", 500, "FAIL", []));
  } catch (err) {
    return res.json(handleResponse("2", 500, "FAIL", []));
  }
}
export async function VA_Customer_List(req: any, res: any) {
  try {
    const data = req.body;
    const dateFrom = data.DATE_FROM?.trim() || "";
    const dateTo = data.DATE_TO?.trim() || "";
    const bind_data = {
      P_BRANCH: data.BRANCH,
      P_STATUS: data.STATUS,
      P_DATE_FROM: dateFrom ? new Date(dateFrom + "T00:00:00.000Z") : null,
      P_DATE_TO: dateTo ? new Date(dateTo + "T23:59:59.999Z") : null,
      V_CURSOR: { dir: oracleDB.BIND_OUT, type: oracleDB.CURSOR },
    };
    const _res = await execute_procedure(VA_CUSTOMER_LIST, bind_data);
    if (_res.data.length > 0) {
      return res.json(_res);
    }
    return res.json(handleResponse("2", 500, "FAIL", []));
  } catch (err) {
    return res.json(handleResponse("2", 500, "FAIL", []));

  }
}
