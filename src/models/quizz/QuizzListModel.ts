import BaseModel from "../BaseModel";

export default class QuizzListModel extends BaseModel {
  private id?: number;

  private title?: string;

  private type?: string | string[];

  private difficulty?: string;

  private table: string = "exams";

  private columns: string[] = [
    "id",
    "title",
    "type",
    "difficulty",
    "questions_number",
    "duration",
  ];

  private count: boolean = false;

  setCount(count: boolean) {
    this.count = count;
  }

  getCount(): boolean {
    return this.count;
  }

  setId(id: number) {
    this.id = id;
  }

  getId() {
    return this.id;
  }

  setTitle(title: string) {
    this.title = title;
  }

  getTitle() {
    return this.title;
  }

  setType(type: string | string[]) {
    this.type = type;
  }

  getType() {
    return this.type;
  }

  setDifficulty(difficulty: string) {
    this.difficulty = difficulty;
  }

  getDifficulty() {
    return this.difficulty;
  }

  async fetch() {
    try {
      const response = await this.get(
        this.table,
        this.count ? ["COUNT(*)"] : this.columns,
        [
          this.id ? { key: "id", operand: "=", value: this.id } : undefined,
          this.title ? { key: "title", value: this.title } : undefined,
          this.type ? { key: "type", value: this.type } : undefined,
          this.difficulty
            ? { key: "difficulty", value: this.difficulty }
            : undefined,
        ]
      );

      if (this.id || this.title) {
        return { ...response, values: response.values[0] };
      }

      return response;
    } catch (err) {
      console.log(err);
      return this.generateResult("error", "An internal error occured", []);
    }
  }
}
