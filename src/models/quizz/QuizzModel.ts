import questionInterface from "@/interfaces/questionInterface";
import BaseModel from "../BaseModel";
import responseInterface from "@/interfaces/responseInterface";

export default class QuizzModel extends BaseModel {
  private id?: number;

  private country?: string;

  private difficulty?: string;

  private duration: number = 0;

  private examQuestionsTable: string = "exam_questions";

  private examTable: string = "exams";

  private limit?: number;

  private questionsTable: string = "questions";

  private questionIdList?: number[] = [];

  private questionsColumns: string[] = [
    "id",
    "question",
    "a",
    "b",
    "c",
    "d",
    "e",
    "correct_answer",
    "created_at",
    "type",
    "difficulty",
    "question_image",
    "a_image",
    "b_image",
    "c_image",
    "d_image",
    "e_image",
    "correct_answer_image",
  ];

  private examColumns = [
    "title",
    "type",
    "difficulty",
    "questions_number",
    "duration",
    "country",
  ];

  private examQuestionColumns = ["exam_id", "question_id"];

  private title?: string;

  private type?: string | string[];

  setId(id: number) {
    this.id = id;
  }

  public getId() {
    return this.id;
  }

  public setCountry(country: string) {
    this.country = country;
  }

  public getCountry() {
    return this.country;
  }

  public setDifficulty(difficulty: string) {
    this.difficulty = difficulty;
  }

  public getDifficulty() {
    return this.difficulty;
  }

  public setDuration(duration: number) {
    this.duration = duration;
  }

  public getDuration() {
    return this.duration;
  }

  public setLimit(limit: number) {
    this.limit = limit;
  }

  public setQuestionIdList(questionIdList: number[]) {
    this.questionIdList = questionIdList;
  }

  public getQuestionIdList() {
    return this.questionIdList;
  }

  public setTitle(title: string) {
    this.title = title;
  }

  public getTitle() {
    return this.title;
  }

  public setType(type: string | string[]) {
    this.type = type;
  }

  public getType() {
    return this.type;
  }

  async upload() {
    try {
      const examResponse: responseInterface = await this.post(
        this.examTable,
        this.examColumns,
        [
          this.title,
          this.type,
          this.difficulty,
          this.limit,
          this.duration,
          this.country,
        ],
        true
      );

      if (examResponse.status !== "ok") {
        console.log(examResponse);
        return examResponse;
      }
      console.log("response", examResponse);

      this.id = examResponse.id;

      const examQuestionsResponse = await this.post(
        this.examQuestionsTable,
        this.examQuestionColumns,
        this.questionIdList?.map((questionId) => [this.id, questionId]).flat()!
      );

      console.log("response", examQuestionsResponse);

      return examQuestionsResponse;
    } catch (err) {
      console.log(this.generateResult("err", err, []));

      return this.generateResult("err", "An internal error occured", []);
    }
  }

  async addNew() {
    console.log(
      "adding new questions",
      this.examQuestionsTable,
      this.examQuestionColumns,
      this.questionIdList
    );
    try {
      return await this.post(
        this.examQuestionsTable,
        this.examQuestionColumns,
        this.questionIdList?.map((questionId) => [this.id, questionId]).flat()!
      );
    } catch (err) {
      console.log(this.generateResult("err", err, []));

      return this.generateResult("err", "An internal error occured", []);
    }
  }

  async fetch() {
    try {
      return this.get(
        this.questionsTable,
        this.questionsColumns,
        [
          {
            key: `${this.examQuestionsTable}.exam_id`,
            operand: "=",
            value: this.id,
          },
        ],
        undefined,
        undefined,
        [
          {
            table: this.examQuestionsTable,
            columns: this.examColumns,
            conditions: [
              {
                key: `${this.examQuestionsTable}.question_id`,
                operand: "=",
                value: `${this.questionsTable}.id`,
              },
            ],
          },
        ],
        undefined
      );
    } catch (err) {}
  }
  async delete() {
    try {
      return await this.remove(this.examTable, [
        { key: "id", operand: "=", value: this.id },
      ]);
    } catch (err) {
      console.log("internal error", err);
      return this.generateResult("error", "An internal error occured", []);
    }
  }
}
