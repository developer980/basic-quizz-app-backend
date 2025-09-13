export interface statsInterfaceGeneral {
  usersLength: number;
  questionsLength: number;
  examsLength: number;
}

export interface statsInterfaceFilter {
  users?: false;
  questions?: false;
  exams?: false;
}
