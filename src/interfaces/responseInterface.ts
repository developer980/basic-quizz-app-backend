export default interface responseInterface {
  status: string;
  message: string | unknown;
  values: any;
  totalRows?: number;
  id?: number;
}
