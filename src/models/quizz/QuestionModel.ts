import questionInterface from "@/interfaces/questionInterface";
import BaseModel from "../BaseModel";

// Data model for a single question

export default class QuestionModel extends BaseModel {
  private id?: number;

  private answers: string[] = [];

  private correctAnswer: string = "";

  private difficulty: string = "";

  private questionImage: string = "";

  private question: string = "";

  private table = "questions";

  private totalOptionsList = ["a", "b", "c", "d", "e"];

  constructor() {
    super();
  }

  setId(id: number) {
    this.id = id;
  }

  getId() {
    return this.id;
  }

  setQuestion(question: string) {
    this.question = question;
  }

  getQuestion(): string {
    return this.question;
  }

  setAnswers(answers: string[]) {
    this.answers = answers;

    switch (answers.length) {
      case 2:
        this.difficulty = "easy";
        break;
      case 3:
        this.difficulty = "intermediate";
        break;
      case 4:
        this.difficulty = "hard";
        break;
    }
  }

  getAnswers() {
    return this.answers;
  }

  setCorrectAnswer(correctAnswer: string) {
    this.correctAnswer = correctAnswer;
  }

  getCorrectAnswer() {
    return this.correctAnswer;
  }

  setQuestionImage(questionImage: string) {
    this.questionImage = questionImage;
  }

  getQuestionImage() {
    return this.questionImage;
  }

  getQuestionDifficulty() {
    return this.difficulty;
  }

  async upload() {
    const cols = [
      "question",
      "answers",
      "image",
      "correct_answer",
      "difficulty",
    ];

    const values = [
      this.question,
      "['" + this.answers.join("', '") + "']",
      this.questionImage,
      this.correctAnswer,
      this.difficulty,
    ];
    return this.post(this.table, cols, values);
  }

  async change() {
    const answerValues = this.answers.filter((answer) => answer);
    const answerColumns = answerValues.map(
      (_, index) => this.totalOptionsList[index]
    );

    console.log("answer columns", answerColumns);
    return await this.update(
      this.table,
      [
        this.question ? "question" : null,
        ...answerColumns,
        this.correctAnswer ? "correct_answer" : null,
      ],
      [this.question, ...answerValues, this.correctAnswer],
      [{ key: "id", value: this.id }]
    );
  }
}
