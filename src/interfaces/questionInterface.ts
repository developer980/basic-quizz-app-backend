export default interface questionInterface {
  id: number;
  question: string;
  a: string;
  b: string;
  c: string;
  d: string;
  e: string;
  image: string;
  correctAnswer: string;
  createdAt?: string;
  notes?: string;
  difficulty?: string;
  type?: string;
  questionImage?: string;
  aImage?: string;
  bImage?: string;
  cImage?: string;
  dImage?: string;
  eImage?: string;
  correctAnswerImage?: string;
}

export interface questionFilterInterface {
  id?: number;
  question?: string;
}

export interface questionPropsInterface extends questionInterface {
  selected?: boolean;
  preview?: boolean;
  onSelect?: (param: any) => void;
}

export interface questionRequestBodyInterface {
  page: number;
  filters: any;
}
