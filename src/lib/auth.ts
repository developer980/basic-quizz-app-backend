import UserController from "@/controllers/UserController";
import { Adapter } from "next-auth/adapters";

const userController = new UserController();

// custom adapter for third party user session

export const SessionAdapter: Adapter = {
  // custom method for user creation
  async createUser(user: any): Promise<any | null> {
    console.log("creating user", user);
    const { email, name, image } = user;
    const userName: string = email.split("@")[0];

    const registerResponse = await userController.registerUserWithProvider({
      email: email as string,
      fullName: name as string,
      userName: userName as string,
      profilePicture: image as string,
      provider: "google",
    });

    if (registerResponse?.status !== "ok") {
      return null;
    }

    const response = await userController.fetchUsers({
      email: email,
      provider: "google",
    });
    const userInfo = response.values[0];

    console.log("new user", userInfo);
    return {
      id: userInfo.id as string,
      email: userInfo.email,
      emailVerified: null,
    };
  },

  // custom method for session creation
  async createSession(session: any): Promise<any> {
    console.log("creating session", session);
    const { sessionToken, userId, expires } = session;
    await userController.loginUserWithProvider(session);

    return { sessionToken, userId, expires };
  },

  // custom method for user fetching
  async getUserByEmail(email?: string): Promise<any | null> {
    const response = await userController.fetchUsers({
      email: email,
      provider: "google",
    });

    console.log("checking for user", response);

    if (response.status === "not found") {
      return null;
    }

    const userInfo = response.values[0];

    return {
      id: userInfo.id as string,
      email: userInfo.email,
    };
  },

  async linkAccount(account: any): Promise<any> {
    console.log("linking account", account);
    return await userController.loginUserWithProvider(account);
  },

  async getUserByAccount({ providerAccountId, provider }): Promise<any> {
    return;
  },

  async getSessionAndUser(sessionToken): Promise<any | null> {
    const response = await userController.loadUserSession(sessionToken);

    console.log("getting session", sessionToken);

    if (response.status === "not found") {
      return null;
    }
    const userInfo = response.values[0];
    return {
      id: userInfo.userId,
      email: userInfo.email,
      emailVerified: null,
    };
  },
};
