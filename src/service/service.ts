import oracleDB from 'oracledb'
import { connection } from '../lib/orcl'
import axios from "axios";
import dotenv from "dotenv";
import { HTTP_OK, HTTP_SERVER_ERROR } from '../util/httpStatusCode'
dotenv.config();

export async function execute_procedure(statement: string, bind_data: any) {
    try {
        const conn = await connection()
        if (conn.isHealthy()) {
            const query: any = await conn.execute(
                statement,
                bind_data,
                { outFormat: oracleDB.OUT_FORMAT_OBJECT }
            )
            const result = query.outBinds.V_CURSOR
            const rows = await result.getRows();
            await result.close();
            conn.commit()
            conn.close()
            return { error: '0', statusCode: HTTP_OK, message: 'SUCCESS', data: rows }
        } else {
            conn.close()
            return { error: '1', statusCode: HTTP_SERVER_ERROR, message: 'Database connection error', data: [] }
        }
    }
    catch (err: any) {
        console.log(err)
        return { error: '2222', message: err.message, data: err }
    }
}
export function post_service(url: string, body: any): Promise<any> {
    return new Promise((resolve, reject) => {
        axios.create()
            .post(process.env.PROJECT_CENTER_URl + url, body)
            .then((res) => {
                resolve({ errorStatus: '0', message: 'SUCCESS', data: res.data })
            })
            .catch((err) => {
                resolve({ errorStatus: '1', message: err.message, data: err })
            })
    })
}