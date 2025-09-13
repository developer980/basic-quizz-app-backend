import conditionInterface, {
  leftJoinConditionsInterface,
} from "@/interfaces/queryInterface";
import responseInterface from "@/interfaces/responseInterface";
import excuteQuery from "@/lib/db";
import { createTransport } from "@/lib/email";
import { paginationInterface } from "@/interfaces/apiRequestInterface";
const crypto = require("crypto");
const bcrypt = require("bcrypt");

// base model serving common methods used by multiple classes

export default class BaseModel implements responseInterface {
  status: string;
  message: string | unknown;
  values: [];

  constructor() {
    this.status = "ok";
    this.message = "";
    this.values = [];
  }

  generateResult(
    status: string,
    message: string | unknown,
    values: any
  ): responseInterface {
    return {
      status: status,
      message: message,
      values: values,
    };
  }

  async post(
    table: string,
    columns: string[],
    values: any[],
    returnValue?: boolean
  ) {
    console.log("values", values);
    try {
      const valuesPlaceholders = values
        .filter((item, index) => index % columns.length === columns.length - 1)
        .map((item, index) => {
          const currentLevel = index * columns.length;
          return (
            "(" +
            values
              .slice(currentLevel, currentLevel + columns.length)
              .map((item, index) => "?") // `$${currentLevel + index + 1}`)
              .join(", ") +
            ")"
          );
        })
        .join(", ");

      const query = `INSERT INTO ${table} (${columns.join(
        ", "
      )}) VALUES ${valuesPlaceholders}`;

      // const returningQuery;

      // console.log("query", query);
      // console.log("values", values);

      return await this.query(query, values, false, returnValue);
    } catch (e: unknown) {
      return this.generateResult("error", e, []);
    }
  }

  async get(
    table: string,
    columns: string[] | null,
    conditions: (conditionInterface | undefined)[] | undefined,
    pagination?: paginationInterface,
    randomise?: boolean,
    leftJoinConditions?: leftJoinConditionsInterface[],
    limit?: number
  ) {
    console.log("conditions", conditions);
    try {
      let selectedColumns = "";

      let leftJoinQuery = "";

      if (!leftJoinConditions) {
        selectedColumns =
          columns && columns.length
            ? columns[0] === "COUNT(*)"
              ? ""
              : columns.join(", ") + ","
            : "*,";
      } else {
        selectedColumns =
          columns && columns.length
            ? columns[0] === "COUNT(*)"
              ? ""
              : columns.map((column) => `${table}.${column}`).join(", ") + ","
            : "*,";

        leftJoinQuery = leftJoinConditions
          ?.map((condition) => {
            const leftJoinConditionsArray: string | undefined =
              condition.conditions
                ?.map((condition) =>
                  condition.operand && condition.operand === "="
                    ? `${condition.key} 
              = 
                ${condition.value}`
                    : `${condition.key} 
              LIKE 
                '%${condition.value}%'`
                )
                .join(" AND ");

            const query = `LEFT JOIN ${condition.table} ON ${leftJoinConditionsArray}`;

            return query;
          })
          .join(" ");
      }

      const conditionsArray: string | undefined = conditions
        ?.filter((condition) => (condition ? condition : null))
        .map((condition) =>
          Array.isArray(condition?.value)
            ? `${condition?.key} 
      IN 
        (${condition?.value.map((item) => `'${item}'`)})`
            : condition?.operand && condition?.operand === "="
            ? `${condition?.key} 
      = 
        ${
          typeof condition.value === "string"
            ? `'${condition.value}'`
            : condition.value
        }`
            : `${condition?.key} 
      LIKE 
        '%${condition?.value}%'`
        )
        .join(" AND ");

      const paginationQuery = pagination
        ? ` LIMIT ${pagination.itemsPerPage} OFFSET ${
            pagination.page * pagination.itemsPerPage
          }`
        : "";

      const limitQuery = limit ? ` LIMIT ${limit} ` : "";

      const orderCondition = `ORDER BY ${
        randomise
          ? "RAND()"
          : leftJoinQuery && leftJoinConditions
          ? `${leftJoinConditions[0].table}.id`
          : `id`
      }`;

      const query = `SELECT ${selectedColumns} COUNT(*) OVER() AS total_rows FROM ${table} ${leftJoinQuery} ${
        conditionsArray?.length ? "WHERE " + conditionsArray : ""
      }  ${orderCondition} ${paginationQuery} ${limitQuery}`;

      const response = await this.query(query, null, true);

      if (!(response.values && response.values.length)) {
        return { ...response, status: "not found" };
      }
      return response;
    } catch (e) {
      return this.generateResult("error", "", []);
    }
  }

  async update(
    table: string,
    column: string | (string | null | undefined)[],
    value: string | (string | null | undefined)[],
    conditions: (conditionInterface | undefined)[]
  ) {
    let index = 0;

    const columns = Array.isArray(column)
      ? column.filter((item, index) => conditions[index])
      : column;

    console.log(column);

    const queryConditions = conditions.filter((item) => item);

    const columnQuery = Array.isArray(column)
      ? column
          .filter((item) => item)
          .map((column) => {
            if (column) {
              index++;
              return `${column} = ?`;
            }
          })
          .join(", ")
      : () => {
          index++;
          return `${column} = ?`;
        };

    const conditionsArray: (string | null)[] = queryConditions
      ?.map((condition) => (condition ? `${condition.value}` : null))
      .filter((item) => item);

    const conditionsPlaceholders: string | undefined = queryConditions
      ?.map((condition) => {
        if (condition) {
          index++;
          return `${condition.key} = ?`;
        }
      })
      .join(" AND ");

    console.log(conditionsPlaceholders, "column", columnQuery);

    const query = `UPDATE ${table} SET ${columnQuery} WHERE ${conditionsPlaceholders}`;

    const values = Array.isArray(value)
      ? [...value.filter((item) => item), ...conditionsArray]
      : [value, ...conditionsArray];

    return await this.query(query, values);
  }

  async remove(table: string, conditions: conditionInterface[]) {
    try {
      console.log("conditions", conditions);
      const conditionsArray: string = conditions
        .map((condition: conditionInterface) =>
          Array.isArray(condition.value)
            ? `${condition.key} 
          IN 
           (${condition?.value.map((item) => `'${item}'`)})`
            : condition?.operand && condition?.operand === "="
            ? `${condition?.key} 
      = 
        ${
          typeof condition.value === "string"
            ? `'${condition.value}'`
            : condition.value
        }`
            : `${condition?.key} 
      LIKE 
        '%${condition?.value}%'`
        )
        .join(" AND ");
      const query = `DELETE FROM ${table} WHERE ${conditionsArray};`;

      return await this.query(query, null);
    } catch (e) {
      return this.generateResult("error", "Internal error basemodel: " + e, []);
    }
  }

  async query(
    query: string,
    values: any,
    fetch?: boolean,
    returnValue?: boolean
  ) {
    return await excuteQuery({
      query: query,
      values: values,
      fetch: fetch,
      returnValue: returnValue,
    });
  }

  async getSession(token: string | undefined) {
    const query = `SELECT users.id, users.email, users.username, users.full_name, users.image, users.user_type, users.country, user_subscriptions.subscription_type, user_subscriptions.subscription_id, user_sessions.expires_at FROM user_sessions LEFT JOIN users ON user_sessions.user_id = users.id LEFT JOIN user_subscriptions ON user_subscriptions.user_id = users.id
WHERE token = ?;`;

    const values = [token];

    const response = await this.query(query, values);

    if (!(response.values && response.values.length)) {
      return { ...response, status: "not found" };
    }
    return response;
  }

  async getSubscription(id: string) {
    const query = `SELECT * FROM user_subscriptions WHERE user_id ='${id}'`;

    return await this.query(query, null);
  }

  sanitizeString(str: string | undefined) {
    const string = str?.replace(/[^a-z0-9áéíóúñü \.,_\-$@]/gim, "");
    return string?.trim();
  }

  sendMail = async (
    mailOptions: {
      from: string;
      to: string;
      subject: string;
      html: string;
    },
    successMessage?: string
  ): Promise<responseInterface> => {
    try {
      const transport = await createTransport();

      await transport.sendMail(mailOptions);
      return this.generateResult("ok", successMessage, []);
    } catch (e) {
      console.log("email error", e);
      return this.generateResult("error", "An internal error occured", []);
    }
  };

  generateToken(length: number) {
    const token = crypto.randomBytes(length);
    return token;
  }

  async hashString(string: string) {
    try {
      const salt = await bcrypt.genSalt(13);
      const hash = await bcrypt.hash(string, salt);

      return hash;
    } catch (e) {
      console.error("Error", e);
      return e;
    }
  }
}
