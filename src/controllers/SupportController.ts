import responseInterface from "@/interfaces/responseInterface";
import { UserInterface } from "@/interfaces/userInterface";
import BaseModel from "@/models/BaseModel";
import SupportRequestListModel from "@/models/SupportRequestListModel";
import SupportRequestModel from "@/models/SupportRequestModel";
import UserListModel from "@/models/UserListModel";
import UserModel from "@/models/UserModel";

export default class SupportController {
  async getUserRequests() {
    const supportRequestListModel = new SupportRequestListModel();

    return supportRequestListModel.fetch();
  }

  async sendMessage(email: string, message: string) {
    const supportRequestModel = new SupportRequestModel();
    const userListModel = new UserListModel();

    supportRequestModel.setEmail(email);
    supportRequestModel.setRequestMessage(message);

    const response = await supportRequestModel.upload();

    if (response.status != "ok") {
      return response;
    }

    userListModel.setType("HELP");
    const userListResponse: responseInterface = await userListModel.fetch();
    const userList = userListResponse.values;

    return await userListModel.sendMail({
      from: `"No Reply" <${process.env.APP_USER}>`,
      to: userList.map((user: UserInterface) => user.email),
      subject: "We have a new user request",
      html: `
            <h1><b>New user request:</b></h1> <br/>
            <h2><b>Email:</b> ${email}</h2>
            <p>"${message}"</p>
          `,
    });
  }
}
