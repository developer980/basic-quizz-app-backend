import AdmZip from "adm-zip";
import { paginationInterface } from "./../../interfaces/apiRequestInterface";
import questionInterface from "@/interfaces/questionInterface";
import BaseModel from "../BaseModel";
import xlsx from "xlsx";
import conditionInterface from "@/interfaces/queryInterface";
import * as fs from "fs";
import path from "path";

// Data model for a question list

export default class QuestionListModel extends BaseModel {
  constructor() {
    super();
  }

  private questionList: questionInterface[] = [];

  private idList: number[] = [];

  private id?: number;

  private question?: string;

  private type?: string | string[];

  private table = "questions";

  private difficulty?: string;

  private valuesArray: string[] = [];

  private limit: number = 0;

  private pagination: paginationInterface | undefined = undefined;

  private questionIdsFilter: number[] | undefined = undefined;

  private images: string[] = [];

  private count?: boolean;

  private uploadCols: string[] = [
    "question",
    "a",
    "b",
    "c",
    "d",
    "e",
    "correct_answer",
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

  private imageKeys: string[] = [
    "questionImage",
    "aImage",
    "bImage",
    "cImage",
    "dImage",
    "eImage",
    "correctAnswerImage",
  ];

  processQuestionFile({
    questionsFile,
    imagesFile,
  }: {
    questionsFile: Buffer;
    imagesFile?: Buffer;
  }) {
    const workbook = xlsx.read(questionsFile, { type: "buffer" });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const jsonQuestionList = xlsx.utils
      .sheet_to_json(worksheet)
      .map((question: any) => {
        return {
          question: question.question ? question.question : "",
          a: question.a ? question.a : "",
          b: question.b ? question.b : "",
          c: question.c ? question.c : "",
          d: question.d ? question.d : "",
          e: question.e ? question.e : "",
          correctAnswer: question.correctAnswer ? question.correctAnswer : "",
          ...question,
        };
      });

    // console.log("jsonQuestionList", jsonQuestionList);

    if (imagesFile) {
      const zip = new AdmZip(imagesFile);
      const zipEntries = zip.getEntries();
      const imagesArray: any[] = [];
      zipEntries.forEach((entry) => {
        console.log("image", entry);
        imagesArray.push({
          fileName: entry.entryName,
          imageData: entry.getData(),
        });
      });

      console.log("questionList", jsonQuestionList);
      console.log("images array", imagesArray);

      const rootPath = process.cwd();
      const fileDirPath = path.join(rootPath, "public", "questionImages");
      const newFileNames: string[] = [];

      const files = fs.readdirSync(fileDirPath);
      console.log("Files in directory:", files);
      const lastFileName =
        files && files.length
          ? parseInt(files[files.length - 1].split(".")[0]) + 1
          : 0;
      imagesArray.forEach((image, index) => {
        const newFileName = `${lastFileName + index}.png`;
        const filePath = path.join(
          rootPath,
          "public",
          "questionImages",
          newFileName
        );

        newFileNames.push(newFileName);
        fs.writeFileSync(filePath, image.imageData);
      });

      let counter: number = 0;

      console.log("new file names", newFileNames);

      jsonQuestionList.forEach((question: any, row) => {
        const keysArray = Object.keys(question);
        const questionObj = question;
        Object.keys(question).forEach((key, index) => {
          console.log("question", question[key]);
          if (
            question[key] &&
            typeof question[key] === "string" &&
            question[key].includes("[image]")
          ) {
            console.log("image cell", question[key]);
            console.log("new file names", index, newFileNames[counter]);
            questionObj[`${this.imageKeys[index]}`] = newFileNames[counter];
            question[key] = question[key]
              .replace("[image]", " ")
              .replace(/\s+/g, "");
            counter++;
          }
        });

        this.questionList.push(questionObj);
      });
    } else {
      this.questionList = jsonQuestionList;
    }

    console.log("questionList", this.questionList);
  }

  setIdList(idList: number[]) {
    this.idList.push(...idList);
  }

  setLimit(limit: number) {
    this.limit = limit;
  }

  getLimit() {
    return this.limit;
  }

  setPagination(pagination: paginationInterface) {
    this.pagination = pagination;
  }

  getPagination() {
    return this.pagination;
  }

  setId(id?: number) {
    this.id = id;
  }

  getId() {
    return this.id;
  }

  setQuestion(question?: string) {
    this.question = question;
  }

  getQuestion() {
    return this.question;
  }

  setType(type?: string | string[]) {
    this.type = type;
  }

  getType() {
    return this.type;
  }

  setDifficulty(difficulty?: string) {
    this.difficulty = difficulty;
  }

  getDifficulty() {
    return this.difficulty;
  }

  public getCount(): boolean {
    return this.count!;
  }

  public setQuestionIdsFilter(questionIdsFilter: number[]): void {
    this.questionIdsFilter = questionIdsFilter;
  }

  public getQuestionIdsFilter(): number[] | undefined {
    return this.questionIdsFilter;
  }

  public setCount(count?: boolean): void {
    this.count = count;
  }

  async upload() {
    try {
      // console.log("length", this.questionList.length, this.questionList);
      this.questionList
        .filter((question: questionInterface) => question.question !== null)
        .forEach((question: questionInterface) => {
          const valuesArrayItem: string[] = [];
          if (question.question && question.difficulty) {
            this.valuesArray.push(question.question);
            this.valuesArray.push(question.a ? question.a : "");
            this.valuesArray.push(question.b ? question.b : "");
            this.valuesArray.push(question.c ? question.c : "");
            this.valuesArray.push(question.d ? question.d : "");
            this.valuesArray.push(question.e ? question.e : "");
            this.valuesArray.push(question.correctAnswer);
            this.valuesArray.push(question.type as string);
            this.valuesArray.push(question.difficulty as string);
            this.valuesArray.push(question.questionImage as string);
            this.valuesArray.push(question.aImage as string);
            this.valuesArray.push(question.bImage as string);
            this.valuesArray.push(question.cImage as string);
            this.valuesArray.push(question.dImage as string);
            this.valuesArray.push(question.eImage as string);
            this.valuesArray.push(question.correctAnswerImage as string);
          }
        });

      const response = await this.post(
        this.table,
        this.uploadCols,
        this.valuesArray.map((item) => (item === undefined ? null : item))
      );

      return response;
    } catch (e) {
      console.log("internal error question model", e);
      return this.generateResult("Internal error question model", e, []);
    }
  }

  async fetch(randomise?: boolean) {
    const cols: string[] = [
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

    const conditions: (conditionInterface | undefined)[] = [
      this.id
        ? {
            key: "id",
            value: this.id,
          }
        : undefined,

      this.question
        ? {
            key: "question",
            operand: "=",
            value: this.question,
          }
        : undefined,

      Array.isArray(this.type)
        ? this.type
          ? {
              key: "type",
              value: this.type,
            }
          : undefined
        : this.type
        ? {
            key: "type",
            operand: "=",
            value: this.type,
          }
        : undefined,

      this.difficulty
        ? {
            key: "difficulty",
            operand: "=",
            value: this.difficulty,
          }
        : undefined,

      this.questionIdsFilter?.length
        ? {
            key: "id",
            value: this.questionIdsFilter,
          }
        : undefined,
    ];

    try {
      console.log("executing query");
      const response = await this.get(
        this.table,
        this.count ? ["COUNT(*)"] : cols,
        conditions,
        this.pagination,
        randomise,
        undefined,
        this.limit
      );
      console.log("query executed");

      return { ...response, values: response.values.reverse() };
    } catch (e) {
      return this.generateResult(
        "error",
        "Internal error questionlistmodel: " + e,
        []
      );
    }
  }

  async delete() {
    try {
      return this.remove(this.table, [{ key: "id", value: this.idList }]);
    } catch (err) {
      return this.generateResult("error", "An internal error occured", []);
    }
  }
}
