// import mysql, { QueryResult } from "mysql2/promise";
import responseInterface from "@/interfaces/responseInterface";
import { Pool, QueryResult } from "pg";
import { abort } from "process";
import mysql from "mysql2/promise";

// connection pool for managing database connections

export const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 3306,
  database: process.env.DB,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

// execute given query and values (if the case)

export default async function excuteQuery<T>({
  query,
  values,
  fetch = false,
  returnValue = false,
}: {
  query: string;
  values?: any[];
  fetch?: boolean;
  returnValue?: boolean;
}) {
  console.log("res", query, values);
  try {
    const res: any = await db.execute(query, values);

    const results = res.length > 1 && res[1] !== undefined ? res[0] : null;

    console.log("query result", res);
    console.log("rows", results);

    return {
      status: "ok",
      message: "",
      values: results
        ? [
            // results,
            ...results.map((row: any) =>
              fetch
                ? toCamelCase(
                    Object.fromEntries(
                      Object.entries(row).filter(
                        ([key]) => key !== "total_rows"
                      )
                    )
                  )
                : toCamelCase(row)
            ),
          ]
        : [],
      id: res[0].insertId,
      totalRows: fetch && results && results[0] ? results[0].total_rows : null,
    };
  } catch (e) {
    console.log("query", query, values);
    console.log("query error", e);
    return {
      status: "error",
      message: "An internal error occured",
      values: [],
    };
  }
}

function toCamelCase(row: any) {
  return Object.keys(row).reduce((acc: any, key) => {
    const camelCaseKey = key.replace(/_([a-z])/g, (_, char) =>
      char.toUpperCase()
    );
    acc[camelCaseKey] = row[key];
    return acc;
  }, {});
}
