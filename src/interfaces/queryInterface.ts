export default interface conditionInterface {
  key: string;
  operand?: string;
  value: string | number | string[] | number[] | undefined;
}

export interface leftJoinConditionsInterface {
  table?: string;
  columns?: string[] | null;
  conditions?: conditionInterface[];
}
