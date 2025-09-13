import responseInterface from "@/interfaces/responseInterface";
import BaseModel from "../BaseModel";

// TODO : add upload results functionality

export default class QuizzResultsModel extends BaseModel {
  private id: number = 0;

  private percentageGrade: number = 0;

  private table: string = "user_exam_results";

  private columns: string[] = [
    "exam_id",
    "user_id",
    "correct_questions",
    "percentage_grade",
    "flagged_questions_id_list",
  ];

  private userId?: number;

  private examId?: number;

  private correctQuestions?: number;

  private questionsNumber?: number;

  private pergentageGrade?: number;

  private flaggedQuestions?: string;

  public getCorrectQuestions(): number {
    return this.correctQuestions!;
  }

  public setCorrectQuestions(correctQuestions: number): void {
    this.correctQuestions = correctQuestions;
  }

  public setId(id: number): void {
    this.id = id;
  }

  public getId(): number {
    return this.id;
  }

  public getPercentageGrade(): number {
    return this.percentageGrade;
  }

  public setPercentageGrade(percentageGrade: number): void {
    this.percentageGrade = percentageGrade;
  }

  public setUserId(userId: number): void {
    this.userId = userId;
  }

  public getUserId(): number {
    return this.userId!;
  }

  public setExamId(examId: number): void {
    this.examId = examId;
  }

  public getExamId(): number {
    return this.examId!;
  }

  public getQuestionsNumber(): number {
    return this.questionsNumber!;
  }

  public setQuestionsNumber(questionsNumber: number): void {
    this.questionsNumber = questionsNumber;
  }

  public getPergentageGrade(): number {
    return this.pergentageGrade!;
  }

  public setPergentageGrade(pergentageGrade: number): void {
    this.pergentageGrade = pergentageGrade;
  }

  public getFlaggedQuestions(): string {
    return this.flaggedQuestions!;
  }

  public setFlaggedQuestions(flaggedQuestions: string): void {
    this.flaggedQuestions = flaggedQuestions;
  }

  public async fetch(): Promise<responseInterface> {
    try {
      return await this.get(this.table, null, [
        this.id ? { key: "id", operand: "=", value: this.id } : undefined,
        this.userId
          ? { key: "user_id", operand: "=", value: this.userId }
          : undefined,
        this.examId
          ? { key: "exam_id", operand: "=", value: this.examId }
          : undefined,
        this.percentageGrade
          ? {
              key: "percentage_grade",
              operand: "=",
              value: this.percentageGrade,
            }
          : undefined,
        this.questionsNumber
          ? {
              key: "questions_number",
              operand: "=",
              value: this.questionsNumber,
            }
          : undefined,
        this.correctQuestions
          ? {
              key: "correct_questions",
              operand: "=",
              value: this.correctQuestions,
            }
          : undefined,
      ]);
    } catch (err) {
      console.log("Internal error QuizzResultModel > Fetch", err);
      return this.generateResult("error", "An internal error occured", []);
    }
  }

  public async upload(): Promise<responseInterface> {
    try {
      return await this.post(this.table, this.columns, [
        this.examId,
        this.userId,
        this.correctQuestions,
        this.percentageGrade,
        this.flaggedQuestions,
      ]);
    } catch (err) {
      console.log("Internal error QuizzResultModel > Upload", err);
      return this.generateResult("error", "An internal error occured", []);
    }
  }
}
