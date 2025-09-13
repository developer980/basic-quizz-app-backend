import questionInterface from "./questionInterface";

export interface ExamInfoInterface {
  examType: string;
  difficulty: string;
  duration: string;
  questions: number;
  passed?: boolean;
}

export interface ExamPropertiesInterface {
  id?: number;
  title?: string;
  type?: string | string[];
  difficulty?: string;
  country?: string;
  category?: string;
  limit?: number;
  questionsNumber?: number;
  questionIdList?: number[];
  duration?: number;
}

export interface QuestionPropertiesInterface {
  difficulty?: string;
  type?: string;
  limit?: number;
  questionIdsFilter?: number[];
}

export interface ExamCardInterface {
  id?: number;
  title?: string;
  examType?: string;
  difficulty?: string;
  duration?: string;
  questionsNumber?: number;
  passed?: boolean;
}

export interface ExamStartInterface extends ExamCardInterface {
  marksPerQuestion: number;
  totalQuestions: number;
  totalMarks: number;
  attempts: number;
}

export interface selectionInterface {
  id: number;
  selectedAnswer: string;
}

export interface selectionResutInterface
  extends selectionInterface,
    questionInterface {
  correct: boolean;
}

export interface examResultInterface {
  id?: number;
  userId?: number;
  examId?: number;
  correctQuestionsLength?: number;
  questionListLength?: number;
  percentageGrade?: number;
  flaggedQuestions?: string;
}
