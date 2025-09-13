import BaseModel from "./BaseModel";

export default class SubscriptionModel extends BaseModel {
  private table = "user_subscriptions";
  private userId?: number;
  private subscriptionId?: string;
  private subscriptionType?: string;

  setUserId(id: number) {
    this.userId = id;
  }

  setSubscriptionId(id: string) {
    this.subscriptionId = id;
  }

  setSubscriptionType(level: string) {
    this.subscriptionType = level;
  }

  async subscribe() {
    try {
      const columns = ["user_id", "subscription_id", "subscription_type"];

      console.log("subscribing", this);

      return await this.post(this.table, columns, [
        this.userId,
        this.subscriptionId,
        this.subscriptionType,
      ]);
    } catch (e) {
      return this.generateResult("error", "SubscriptionModel error " + e, []);
    }
  }

  async unsubscribe() {
    try {
      return this.remove(this.table, [
        { key: "subscription_id", value: this.subscriptionId },
      ]);
    } catch (e) {
      console.log("SubscriptionController error: ", e);
      return this.generateResult(
        "error",
        "SubscriptionController error: " + e,
        []
      );
    }
  }
}
