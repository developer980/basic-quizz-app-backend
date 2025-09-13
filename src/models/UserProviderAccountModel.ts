import { User } from "next-auth";
import BaseModel from "./BaseModel";

export default class UserProviderAccountModel extends BaseModel {
  private id?: string;

  private provider: string;

  private providerAccountId: string;

  private userId: number;

  private accessToken: string;

  private refreshToken: string;

  private table: string = "user_accounts";
  private columns: string[] = [
    "user_id",
    "provider",
    "provider_account_id",
    "access_token",
    "refresh_token",
  ];

  constructor(
    provider: string,
    providerAccountId: string,
    userId: number,
    accessToken: string,
    refreshToken: string
  ) {
    super();
    this.provider = provider;
    this.providerAccountId = providerAccountId;
    this.userId = userId;
    this.accessToken = accessToken;
    this.refreshToken = refreshToken;
  }

  async upload() {
    try {
      return await this.post(this.table, this.columns, [
        this.provider,
        this.providerAccountId,
        this.userId,
        this.accessToken,
        this.refreshToken,
      ]);
    } catch (err) {
      console.log(
        this.generateResult(
          "error",
          "An internal error occured on UserProvideAccountModel: " + err,
          []
        )
      );
      return this.generateResult("error", "An internal error occured", []);
    }
  }
}
