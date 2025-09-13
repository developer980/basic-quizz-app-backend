import { paginationInterface } from "@/interfaces/apiRequestInterface";
import { UserInterface } from "@/interfaces/userInterface";
import BaseModel from "./BaseModel";
import responseInterface from "@/interfaces/responseInterface";

export default class UserListModel extends BaseModel {
  private userList?: UserInterface[];

  private idList?: number[];

  private id?: number;

  private userName?: string;

  private email?: string;

  private type?: string | string[];

  private limit?: number;

  private pagination?: paginationInterface;

  private valuesArray?: string[];

  private table = "users";

  private count?: boolean;

  private columns: string[] = [];

  public getUserList(): UserInterface[] | undefined {
    return this.userList;
  }

  public setUserList(userList?: UserInterface[]): void {
    this.userList = userList;
  }

  public getIdList?(): number[] {
    return this.idList!;
  }

  public setIdList(idList?: number[]): void {
    this.idList = idList;
  }

  public getId(): number {
    return this.id!;
  }

  public setId(id?: number): void {
    this.id = id;
  }

  public getEmail(): string {
    return this.email!;
  }

  public setEmail(email?: string): void {
    this.email = email;
  }

  public getType(): string | string[] {
    return this.type!;
  }

  public setType(type?: string): void {
    this.type = type;
  }

  public getUserName(): string {
    return this.userName!;
  }

  public setUserName(userName?: string): void {
    this.userName = userName;
  }
  public getLimit(): number {
    return this.limit!;
  }

  public setLimit(limit?: number): void {
    this.limit = limit;
  }

  public getPagination(): paginationInterface {
    return this.pagination!;
  }

  public setPagination(pagination?: paginationInterface): void {
    this.pagination = pagination;
  }

  public getValuesArray(): string[] {
    return this.valuesArray!;
  }

  public setValuesArray(valuesArray?: string[]): void {
    this.valuesArray = valuesArray;
  }

  public getCount(): boolean {
    return this.count!;
  }

  public setCount(count?: boolean): void {
    this.count = count;
  }

  public async fetch() {
    try {
      return await this.get(
        this.table,
        this.count ? ["COUNT(*)"] : this.columns,
        [
          this.id
            ? {
                key: "id",
                value: this.id,
              }
            : undefined,

          this.userName
            ? {
                key: "username",
                value: this.userName,
              }
            : undefined,

          Array.isArray(this.type)
            ? {
                key: "type",
                value: this.type,
              }
            : this.type
            ? {
                key: "user_type",
                operand: "=",
                value: this.type,
              }
            : undefined,
        ]
      );
    } catch (err) {
      console.log(err);
      return this.generateResult("error", "An internal error occured", []);
    }
  }
}
