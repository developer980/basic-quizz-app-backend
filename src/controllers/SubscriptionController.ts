import UserModel from "@/models/UserModel";
import SubscriptionModel from "@/models/SubscriptionModel";

export default class SubscriptionController {
  async subscribeUser(
    userId: number,
    subscriptionId: string,
    subscriptionLevel: string
  ) {
    const subscriptionModel = new SubscriptionModel();

    subscriptionModel.setUserId(userId);
    subscriptionModel.setSubscriptionId(subscriptionId);
    subscriptionModel.setSubscriptionType(subscriptionLevel);

    return await subscriptionModel.subscribe();
  }

  async unsubscribeUser(subscriptionId: string) {
    const subscriptionModel = new SubscriptionModel();

    subscriptionModel.setSubscriptionId(subscriptionId);
    subscriptionModel.unsubscribe();
  }
}
