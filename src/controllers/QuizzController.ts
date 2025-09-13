import { questionFilterInterface } from "@/interfaces/questionInterface";
import { paginationInterface } from "./../interfaces/apiRequestInterface";
import QuestionListModel from "@/models/quizz/QuestionListModel";
import {
  ExamPropertiesInterface,
  examResultInterface,
} from "@/interfaces/quizzInterface";
import QuizzModel from "@/models/quizz/QuizzModel";
import QuizzListModel from "@/models/quizz/QuizzListModel";
import QuestionModel from "@/models/quizz/QuestionModel";
import QuizzResultsModel from "@/models/quizz/QuizzResultsModel";

import * as fs from "fs";
import path from "path";

export default class QuizzController {
  async createExam(examProperties: ExamPropertiesInterface) {
    const quizzModel = new QuizzModel();
    try {
      quizzModel.setCountry(examProperties.country!);
      quizzModel.setDifficulty(examProperties.difficulty!);
      quizzModel.setDuration(examProperties.duration!);
      quizzModel.setLimit(examProperties.limit!);
      quizzModel.setQuestionIdList(examProperties.questionIdList!);
      quizzModel.setTitle(examProperties.title!);
      quizzModel.setType(examProperties.type!);

      return await quizzModel.upload();
    } catch (err) {
      console.log(
        quizzModel.generateResult(
          "error",
          "Internal error, QuizzController > CreateExam: " + err,
          []
        )
      );
      return quizzModel.generateResult(
        "error",
        "An internal error occured",
        []
      );
    }
  }

  async deleteQuestions(idList: number[]) {
    const questionListModel = new QuestionListModel();

    try {
      questionListModel.setIdList(idList);

      return questionListModel.delete();
    } catch (err) {
      console.log("Internal error QuizzController > deleteQuestions", err);
      return questionListModel.generateResult(
        "error",
        "An internal error occured",
        []
      );
    }
  }

  async fetchQuestions(
    pagination?: paginationInterface,
    conditions?: questionFilterInterface | ExamPropertiesInterface,
    randomise?: boolean,
    limit?: number,
    questionIdsFilter?: number[]
  ) {
    const questionListModel = new QuestionListModel();
    console.log("conditions pages", pagination);

    questionListModel.setId(conditions?.id);

    console.log("ids filter", questionIdsFilter);

    if (questionIdsFilter?.length) {
      questionListModel.setQuestionIdsFilter(questionIdsFilter);
    }

    console.log("conditions controller", conditions);

    if (
      conditions &&
      typeof conditions === "object" &&
      ("title" in conditions || "type" in conditions)
    ) {
      console.log("setting conditions");
      questionListModel.setQuestion(conditions.title);

      if (conditions.type === "general") {
        questionListModel.setType([
          "pharma",
          "nonpharma",
          "structure",
          "calculation",
        ]);
      } else {
        questionListModel.setType(conditions.type);
      }

      questionListModel.setDifficulty(conditions?.difficulty);
    }

    if (pagination) {
      questionListModel.setPagination(pagination);
    }

    if (limit) {
      questionListModel.setLimit(limit);
    }

    return await questionListModel.fetch(randomise);
  }

  async fetchQuestionsLength() {
    const questionListModel = new QuestionListModel();
    try {
      questionListModel.setCount(true);
      return await questionListModel.fetch();
    } catch (err) {
      return questionListModel.generateResult(
        "error",
        "An internal error occured",
        []
      );
    }
  }

  async fetchExamsLength() {
    const quizzListModel = new QuizzListModel();

    try {
      quizzListModel.setCount(true);
      return quizzListModel.fetch();
    } catch {
      return quizzListModel.generateResult(
        "error",
        "An internal error occured",
        []
      );
    }
  }

  async getExams(examProperties: ExamPropertiesInterface) {
    const quizzListModel = new QuizzListModel();

    try {
      quizzListModel.setId(examProperties.id!);
      quizzListModel.setTitle(examProperties.title!);
      quizzListModel.setType(examProperties.type!);
      quizzListModel.setDifficulty(examProperties.difficulty!);

      return await quizzListModel.fetch();
    } catch (err) {
      console.log(
        quizzListModel.generateResult(
          "error",
          "Internal error QuizzController > getExams:" + err,
          []
        )
      );
      return quizzListModel.generateResult(
        "error",
        "An internal error occured",
        []
      );
    }
  }

  async getExamQuestions(id: number) {
    const quizzModel = new QuizzModel();
    quizzModel.setId(id);

    return await quizzModel.fetch();
  }

  async deleteExam(id: number) {
    const quizzModel = new QuizzModel();

    try {
      quizzModel.setId(id);

      return await quizzModel.delete();
    } catch (err) {
      return quizzModel.generateResult(
        "error",
        "An internal error occured",
        []
      );
    }
  }

  async updateExam(id: number, questionsIdsList: number[]) {
    const quizzModel = new QuizzModel();

    try {
      quizzModel.setId(id);
      quizzModel.setQuestionIdList(questionsIdsList);

      return await quizzModel.addNew();
    } catch (err) {
      console.log(
        quizzModel.generateResult(
          "error",
          "Internal error, QuizzController > UpdateExam: " + err,
          []
        )
      );

      return quizzModel.generateResult(
        "error",
        "An internal error occured",
        []
      );
    }
  }

  async updateQuestion(id: number, conditions: any) {
    const questionModel = new QuestionModel();

    try {
      questionModel.setId(id);
      if (conditions.question) {
        questionModel.setQuestion(conditions.question);
      }

      if (conditions.a) {
        questionModel.setAnswers([
          conditions.a,
          conditions.b,
          conditions.c,
          conditions.d!,
        ]);
      }

      if (conditions.answer) {
        questionModel.setCorrectAnswer(conditions.answer);
      }

      return await questionModel.change();
    } catch (err) {
      console.log(err);
      return questionModel.generateResult(
        "error",
        "An internal error occured",
        []
      );
    }
  }

  async uploadExamResult(examResult: examResultInterface) {
    const quizzResultsModel = new QuizzResultsModel();
    quizzResultsModel.setExamId(examResult.examId!);
    quizzResultsModel.setUserId(examResult.userId!);
    quizzResultsModel.setPercentageGrade(examResult.percentageGrade!);
    quizzResultsModel.setQuestionsNumber(examResult.questionListLength!);
    quizzResultsModel.setCorrectQuestions(examResult.correctQuestionsLength!);
    quizzResultsModel.setFlaggedQuestions(examResult.flaggedQuestions!);

    return quizzResultsModel.upload();
  }

  async uploadQuestions({
    questionsFile,
    imagesFile,
  }: {
    questionsFile: Buffer;
    imagesFile?: Buffer;
  }) {
    const questionListModel = new QuestionListModel();

    questionListModel.processQuestionFile({
      questionsFile: questionsFile,
      imagesFile: imagesFile,
    });
    return await questionListModel.upload();
  }

  async updateQuestionImage({
    imageFile,
    imageFileName,
  }: {
    imageFile?: Buffer;
    imageFileName?: string;
  }) {
    try {
      const rootPath = process.cwd();
      const fileDirPath = path.join(rootPath, "public", "questionImages");
      console.log("uploading", imageFile);
      fs.writeFileSync(
        path.join(fileDirPath, imageFileName!),
        imageFile as Buffer
      );

      return {
        status: "ok",
        message: "",
        values: [],
      };
    } catch (err) {
      console.log(err);
      return {
        status: "error",
        message: "an internal error occured",
        values: [],
      };
    }
  }
}
