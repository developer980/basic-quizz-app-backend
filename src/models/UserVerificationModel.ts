import BaseModel from "./BaseModel";
const bcrypt = require("bcrypt");

export default class UserVerificationModel extends BaseModel {
  private country: string = "";

  private email: string = "";

  private fullName: string | null = "";

  private userName: string | null = "";

  private userType: string = "user";

  private password: string = "";

  private token: string = "";

  private table: string = "user_verifications";

  getCountry(): string {
    return this.country;
  }

  setCountry(country: string): void {
    this.country = country;
  }

  getEmail(): string {
    return this.email;
  }

  setEmail(email: string) {
    this.email = email;
  }

  getFullName(): string | null {
    return this.fullName;
  }

  setFullName(fullName: string | null) {
    this.fullName = fullName;
  }

  getUserName(): string | null {
    return this.userName;
  }

  setUserName(userName: string | null) {
    this.userName = userName;
  }

  getPassword(): string {
    return this.password;
  }

  setPassword(password: string) {
    this.password = password;
  }

  setToken(token: string) {
    this.token = token;
  }

  getToken(): any {
    return this.token;
  }

  setUserType(userType: string) {
    this.userType = userType;
  }

  getUserType() {
    return this.userType;
  }

  async upload() {
    try {
      const cols = [
        "username",
        "full_name",
        "email",
        "password",
        "token",
        "user_type",
        "country",
      ];
      const values = [
        this.userName,
        this.fullName,
        this.email,
        this.password,
        this.token,
        this.userType,
        this.country,
      ];
      return await this.post(this.table, cols, values);
    } catch (error) {
      return this.generateResult(
        "error",
        "An internal error occured. We're sorry for any inconvenience",
        []
      );
    }
  }

  async sendVerificationEmail() {
    try {
      return await this.sendMail(
        {
          from: `"No Reply" <${process.env.APP_USER}>`,
          to: this.email,
          subject: "Confirm your user",
          html: `
        <h1>Hi <b>${this.fullName}!</b></h1> <br/>
        <h3>Please confirm your account</h3>
        <p>Please use <a href="${
          process.env.DOMAIN
        }/verify/${encodeURIComponent(
            this.token
          )}">this link</a>, to confirm your account. </p> 
        <br/>

        <p>Thank you for your collaboration!</p>
        <p><b>The Qmed team</b></p>
      `,
        },
        `Hi ${this.fullName} we just sent you a verification email`
      );
    } catch (error) {
      return this.generateResult(
        "error",
        "An internal error occured. We're sorry for any inconvenience",
        []
      );
    }
  }

  async fetch() {
    const response = await this.get(
      this.table,
      ["email", "username", "full_name", "password", "country"],
      [{ key: "token", operand: "=", value: decodeURIComponent(this.token) }]
    );

    if (response.values) {
      this.email = response.values[0].email;
      this.fullName = response.values[0].fullName;
      this.userName = response.values[0].username;
      this.password = response.values[0].password;
      this.country = response.values[0].country;
    }

    return response.values.length > 0;
  }
}
