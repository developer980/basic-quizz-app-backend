import conditionInterface from "@/interfaces/queryInterface";
import BaseModel from "./BaseModel";
import responseInterface from "@/interfaces/responseInterface";
import * as fs from "fs";
import path from "path";
import { profile } from "console";

const bcrypt = require("bcrypt");

// Data model for handling user info

export default class UserModel extends BaseModel {
  private id: number = 0;

  private country: string = "";

  private email: string = "";

  private fullName: string | null = "";

  private userName: string | null = "";

  private userType: string = "user";

  private password: string = "";

  private profilePicture: string | null = "";

  private profilePicturePath?: string;

  private provider: string = "";

  private table: string = "users";

  constructor() {
    super();
  }

  getId(): number {
    return this.id;
  }

  setId(id: number) {
    this.id = id;
  }

  getCountry(): string {
    return this.country;
  }

  setCountry(country: string) {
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

  setUserName(userName: string) {
    this.userName = userName;
  }

  getPassword(): string {
    return this.password;
  }

  setPassword(password: string) {
    this.password = password;
  }

  getProflePhoto(): string | null {
    return this.profilePicture;
  }

  setProvider(provider: string) {
    this.provider = provider;
  }

  getProvider(): string {
    return this.provider!;
  }

  async setProflePhoto(profilePicture: Blob | string) {
    console.log("profile picture", profilePicture);
    if (typeof profilePicture !== "string") {
      const rootPath = process.cwd();
      const fileDirPath = path.join(rootPath, "public", "userProfilePictures");
      const newImagePath = path.join(fileDirPath, `${this.id}.png`);
      const arrayBuffer = await profilePicture.arrayBuffer();
      const imageBuffer = Buffer.from(arrayBuffer);
      fs.writeFileSync(newImagePath, imageBuffer);
      this.profilePicturePath = newImagePath;
    }
  }

  setUserType(userType: string) {
    this.userType = userType;
  }

  getUserType() {
    return this.userType;
  }

  // upload user data to the database

  async upload() {
    try {
      const cols = [
        "username",
        "full_name",
        "email",
        "password",
        "image",
        "user_type",
        "provider",
        "country",
      ];

      const values = [
        this.userName,
        this.fullName,
        this.email,
        this.password,
        this.profilePicture,
        this.userType,
        this.provider,
        this.country,
      ];
      return await this.post(this.table, cols, values);
    } catch (e) {
      return this.generateResult("error", "Internal userModel error" + e, []);
    }
  }

  async fetch(columns: string[] | null, conditions?: object) {
    const newConditions: conditionInterface[] | undefined =
      conditions !== null && conditions !== undefined
        ? Object.keys(conditions).map((key) => {
            return Array.isArray(key)
              ? {
                  key: key,
                  operand: "IN",
                  value: conditions[key as keyof object],
                }
              : {
                  key: key,
                  operand: "=",
                  value: conditions[key as keyof object],
                };
          })
        : undefined;

    try {
      return this.get(this.table, columns, newConditions);
    } catch (e) {
      return this.generateResult("error", e, []);
    }
  }

  // upload user from database

  async delete() {
    try {
      return this.remove(this.table, [
        { key: "id", operand: "=", value: this.id },
      ]);
    } catch (error) {
      console.log(
        this.generateResult("error", "internal error userModel " + error, [])
      );
      return this.generateResult(
        "error",
        "An internal error occured. We're sorry for any inconvenience",
        []
      );
    }
  }

  // update user's password

  async updatePassword() {
    try {
      const hashedPassword = await this.hashString(this.password);
      return await this.update(
        this.table,
        ["password"],
        [hashedPassword],
        [
          {
            key: "email",
            value: this.email,
          },
        ]
      );
    } catch (e) {
      return this.generateResult("error", "internal error userModel " + e, []);
    }
  }

  async updateInfo(): Promise<responseInterface> {
    try {
      const cols = [
        this.email ? "email" : undefined,
        this.fullName ? "full_name" : undefined,
        this.password ? "password" : undefined,
        this.profilePicturePath ? "profile_picture" : undefined,
        this.country ? "country" : undefined,
      ];
      const conditions: (conditionInterface | undefined)[] = [
        this.id ? { key: "id", value: this.id } : undefined,
      ];

      const values = [
        this.email ? this.email : undefined,
        this.fullName ? this.fullName : undefined,
        this.password ? this.password : undefined,
        this.profilePicturePath ? this.profilePicturePath : undefined,
        this.country ? this.country : undefined,
      ].filter((item) => item);

      return await this.update(this.table, cols, values, conditions);
    } catch (err) {
      console.log("Internal error UserModel > updateInfo", err);
      return this.generateResult("error", "An internal error occured", []);
    }
  }
  // check user password

  async passwordIsValidFor(password: string): Promise<boolean> {
    console.log("comparing", this.password, password);
    const result = await bcrypt.compare(this.password, password);
    console.log(result);
    return result;
  }
}
