import BaseModel from "./BaseModel";

export default class SessionModel extends BaseModel {
  private id: number = 0;
  private token: any = "";
  private expirationDate?: Date;
  private table: string = "user_sessions";

  setId(id: number): void {
    this.id = id;
  }

  getId(): number {
    return this.id;
  }

  setToken(token: any): void {
    this.token = token;
  }

  getToken(): any {
    return this.token;
  }

  setExpirationDate({ days, hours }: { days?: number; hours?: number }) {
    const expirationDate = new Date();

    if (days) {
      expirationDate.setDate(expirationDate.getDate() + days);
      console.log("setting days", days);
    } else if (hours) {
      console.log("setting hours", hours);
      expirationDate.setHours(expirationDate.getHours() + hours);
    }

    this.expirationDate = expirationDate;
  }

  async upload() {
    try {
      const columns: string[] = ["user_id", "token", "expires_at"];
      console.log("token", this.token);
      const values: any = [
        this.id,
        this.token.toString("base64"),
        this.expirationDate,
      ];

      const response = await this.post(this.table, columns, values);
      return { ...response, token: this.token.toString("base64") };
    } catch (error) {
      console.log(
        this.generateResult(
          "error",
          "error > sessionModel > upload " + error,
          []
        )
      );
      return this.generateResult(
        "error",
        "An internal error occured, please try again later.",
        []
      );
    }
  }

  async loadSession() {
    try {
      const response = await this.getSession(this.token);

      if (response.status !== "ok") {
        return response;
      }

      console.log("ession", response.values[0]);

      const currentDate = new Date();
      const sessionExpirationDate: Date = response.values[0].expiresAt;

      console.log("is session valid", currentDate < sessionExpirationDate);

      if (currentDate > sessionExpirationDate) {
        return this.generateResult("invalid", "", response.values[0]);
      }

      return this.generateResult("ok", "", response.values[0]);
    } catch (error) {
      console.log(
        this.generateResult(
          "error",
          "Internal error for SessionModel loadSession: " + error,
          []
        )
      );
      return this.generateResult(
        "error",
        "An internal error occured, sorry for any inconvenience.",
        []
      );
    }
  }

  async invalidateSession() {
    try {
      return this.remove(this.table, [{ key: "token", value: this.token }]);
    } catch (e) {
      console.log(this.generateResult("error", "userModel error: " + e, []));

      return this.generateResult(
        "error",
        "An internal error occured, sorry for any inconvenience.",
        []
      );
    }
  }
}
