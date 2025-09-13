import BaseModel from "./BaseModel";

export default class SupportRequestListModel extends BaseModel {
  private table: string = "support_requests";
  async fetch() {
    return this.get(this.table, null, undefined);
  }
}
