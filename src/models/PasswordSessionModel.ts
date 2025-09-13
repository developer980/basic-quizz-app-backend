import responseInterface from "@/interfaces/responseInterface";
import BaseModel from "./BaseModel";

export default class PasswordSessionModel extends BaseModel {
  private table: string = "user_password_reset_session";
  private email?: string = "";
  private username: string = "";
  private otpCode?: string;
  private expirationDate?: string;

  setEmail(email?: string) {
    this.email = email;
  }

  setOTPCode(otpCode?: string) {
    this.otpCode = otpCode;
  }

  getOTPCode(): string | undefined {
    return this.otpCode;
  }

  // async sendPasswordResetEmail(): Promise<responseInterface> {
  //   try {
  //     return await this.sendMail({
  //       from: `"No Reply" <${process.env.APP_USER}>`,
  //       to: this.email as string,
  //       subject: "Confirm your user",
  //       html: `
  //         <h1>Hi <b>${this.username}!</b></h1> <br/>
  //         <h3>Your password reset code is</h3> <br/>
  //         <h2><b>${this.otpCode}</b></h2>

  //         <p>Thank you for your collaboration!</p>
  //         <p><b>The Qmed team</b></p>
  //       `,
  //     });
  //   } catch (error) {
  //     console.log(
  //       this.generateResult(
  //         "error",
  //         "internal error at passwordSessionModel > sendPasswordResetEmail" +
  //           error,
  //         []
  //       )
  //     );

  //     return this.generateResult(
  //       "error",
  //       "An internal error occured. We're sorry for any inconvenience",
  //       []
  //     );
  //   }
  // }

  async upload() {
    try {
      return await this.post(
        this.table,
        ["email", "otp_code", "expiration_date"],
        [this.email, this.otpCode, this.expirationDate]
      );
    } catch (error) {
      console.log(
        this.generateResult(
          "error",
          "Internal error at PasswordSessionModel > Upload: " + error,
          []
        )
      );

      return this.generateResult(
        "error",
        "An internal error occured. We're sorry for any inconvenience",
        []
      );
    }
  }

  async fetch() {
    try {
      return await this.get(
        this.table,
        ["*"],
        [
          { key: "email", value: this.email },
          { key: "otp_code", value: this.otpCode },
        ]
      );
    } catch (error) {
      console.log(
        this.generateResult(
          "error",
          "Internal error at PasswordSessionModel > fetch " + error,
          []
        )
      );

      return this.generateResult(
        "error",
        "An internal error occured. We're sorry for any inconvenience",
        []
      );
    }
  }

  async invalidateSession() {
    try {
      return await this.remove(this.table, [
        { key: "email", value: this.email },
        { key: "otp_code", value: this.otpCode },
      ]);
    } catch (err) {
      return this.generateResult(
        "error",
        "An internal error occured. We're sorry for any inconvenience",
        []
      );
    }
  }

  generateOTPCode(length: number) {
    const digits = "0123456789";

    const mixedDigits = digits.split("").sort(() => Math.random() - 0.5);
    const code = mixedDigits.slice(0, length).join("");

    return code;
  }
}
