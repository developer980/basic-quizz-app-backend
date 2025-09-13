import BaseModel from "./BaseModel";

export default class SupportRequestModel extends BaseModel {
  private answer: string = "";

  private email: string = "";

  private requestMessage: string = "";

  private solved: boolean = false;

  private table: string = "support_requests";

  public getAnswer(): string {
    return this.answer;
  }

  public setAnswer(answer: string): void {
    this.answer = answer;
  }

  public getEmail(): string {
    return this.email;
  }

  public setEmail(email: string): void {
    this.email = email;
  }

  public getRequestMessage(): string {
    return this.requestMessage;
  }

  public setRequestMessage(requestMessage: string): void {
    this.requestMessage = requestMessage;
  }

  public isSolved(): Boolean {
    return this.solved;
  }

  public setSolved(solved: boolean): void {
    this.solved = solved;
  }

  public async upload() {
    try {
      return await this.post(
        this.table,
        ["email", "message"],
        [this.email, this.requestMessage]
      );
    } catch (e) {
      return this.generateResult("error", "An internal error occured!", []);
    }
  }
}
