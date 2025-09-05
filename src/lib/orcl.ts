import oracledb from "oracledb";
import dotenv from "dotenv";
dotenv.config();

export async function connection() {
  oracledb.initOracleClient({ libDir: process.env.LD_LIBRARY_PATH });
  const conn = await oracledb.getConnection({
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    connectionString: process.env.DB_CONNNECTING_STRING,
  });
  return conn;
}
