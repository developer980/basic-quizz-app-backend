import SessionModel from "@/models/SessionModel";
import UserModel from "@/models/UserModel";
import UserVerificationModel from "@/models/UserVerificationModel";
import {
  UserInterface,
  UserSessionDataInterface,
  SessionInterface,
  UserLoginInterface,
  UserProfileInterface,
} from "@/interfaces/userInterface";
import PasswordSessionModel from "@/models/PasswordSessionModel";
import responseInterface from "@/interfaces/responseInterface";
import UserProviderAccountModel from "@/models/UserProviderAccountModel";
import UserListModel from "@/models/UserListModel";
import BaseModel from "@/models/BaseModel";

export default class UserController {
  async confirmUser(token: string): Promise<responseInterface> {
    const userModel = new UserModel();
    const userVerificationModel = new UserVerificationModel();

    userVerificationModel.setToken(token);
    const response = await userVerificationModel.fetch();

    if (!response) {
      return userVerificationModel.generateResult(
        "error",
        "An unexpected error occurred, please try again later",
        []
      );
    }

    userModel.setEmail(userVerificationModel.getEmail());
    userModel.setUserName(userVerificationModel.getUserName()!);
    userModel.setFullName(userVerificationModel.getFullName());
    userModel.setPassword(userVerificationModel.getPassword());
    userModel.setCountry(userVerificationModel.getCountry());

    return await userModel.upload();
  }

  async fetchUsers(
    conditions?: object,
    length?: boolean
  ): Promise<responseInterface> {
    const userModel = new UserModel();

    return userModel.fetch(null, conditions);
  }

  async fetchUsersLength(conditions?: object, length?: boolean) {
    const userListModel = new UserListModel();
    userListModel.setCount(true);

    return await userListModel.fetch();
  }

  async forgotPassword(userData: UserSessionDataInterface): Promise<any> {
    const userModel = new UserModel();
    const sessionModel = new SessionModel();

    try {
      const response = await userModel.fetch(["id", "full_name"], {
        email: userData.email,
      });

      if (response.status === "not found") {
        return {
          ...response,
          message: "Sorry, we couldn't find the specified user",
        };
      }

      sessionModel.setId(response.values[0].id);
      sessionModel.setToken(sessionModel.generateToken(32));
      sessionModel.setExpirationDate({ hours: 1 });
      await sessionModel.upload();
      return await userModel.sendMail(
        {
          from: `"No Reply" <${process.env.APP_USER}>`,
          to: userData.email as string,
          subject: "Reset your password",
          html: `
            <h1>Hi <b>${userModel.getFullName()}!</b></h1> <br/>
            <h2>Reset your password</h2> <br/>
            <h3>Reset your password by clicking this <a href="${
              process.env.DOMAIN
            }${
            userData.userType === "user"
              ? "/auth/reset-password"
              : "/admin/auth/reset-password-admin"
          }/${encodeURIComponent(
            sessionModel.getToken().toString("base64")
          )}">link</a></h3>
  
            <p>Thank you for your collaboration!</p>
            <p><b>The Qmed team</b></p>
          `,
        },
        `Hi ${response.values[0].fullName} we just sent a password reset link to your email`
      );
    } catch (error) {
      console.log(
        sessionModel.generateResult(
          "error",
          "internal error at userController > checkOTPCode" + error,
          []
        )
      );

      return sessionModel.generateResult(
        "error",
        "An internal error occured. We're sorry for any inconvenience",
        []
      );
    }
  }

  async generateUsername(fullName: string): Promise<string> {
    console.log("generating username");
    let newUserName: string = fullName
      ?.replace(" ", "_")
      .toLowerCase()! as string;

    let counter = 0;

    if (newUserName)
      while (await this.isUsernameTaken(newUserName)) {
        newUserName = `${newUserName}${counter}`;
        counter++;
      }

    return newUserName;
  }

  async isUsernameTaken(username: string): Promise<boolean> {
    const baseModel = new BaseModel();
    const response: responseInterface = await baseModel.get("users", null, [
      { key: "username", value: username },
    ]);
    return !!response.values[0];
  }

  async loadUserSession(token: string | undefined): Promise<responseInterface> {
    const sessionModel = new SessionModel();

    sessionModel.setToken(token);

    const response = await sessionModel.loadSession();
    if (response.status === "invalid") {
      await sessionModel.invalidateSession();
    }

    return response;
  }

  async linkUserProviderAccount(account: any) {
    const userProviderAccountModel = new UserProviderAccountModel(
      account.provider,
      account.providerAccountId,
      account.userId ? account.userId : 0,
      account.access_token,
      ""
    );
    try {
      return await userProviderAccountModel.upload();
    } catch (err) {
      console.log(
        userProviderAccountModel.generateResult(
          "error",
          "Intermal error on UserController > linkUserProviderAccount",
          []
        )
      );

      return userProviderAccountModel.generateResult(
        "error",
        "An internal error occured",
        []
      );
    }
  }

  async loginUser(userData: UserLoginInterface): Promise<responseInterface> {
    const sessionModel = new SessionModel();
    const userModel = new UserModel();

    try {
      userModel.setEmail(userData.email);
      userModel.setUserType(userData.userType as string);
      if (userData.password) {
        userModel.setPassword(userData.password);
      }

      const response = await userModel.fetch(["id", "email", "password"], {
        email: userModel.getEmail(),
        user_type:
          userModel.getUserType() === "user"
            ? "user"
            : ["BLOG", "FAQ", "HELP", "EXAM", "QUESTION"],
      });
      const userInfo = response.values[0];

      if (userInfo) {
        if (await userModel.passwordIsValidFor(userInfo.password)) {
          sessionModel.setId(userInfo.id);
          sessionModel.setToken(sessionModel.generateToken(32));

          if (userData.remember) {
            sessionModel.setExpirationDate({ days: 30 });
          } else {
            sessionModel.setExpirationDate({ hours: 1 });
          }
          return await sessionModel.upload();
        }

        return sessionModel.generateResult(
          "not found",
          "Invalid username or password",
          []
        );
      }

      return sessionModel.generateResult(
        "not found",
        "Sorry, we couldn't find the specified user.",
        []
      );
    } catch (err) {
      return sessionModel.generateResult(
        "error",
        "Internal error, userController > userLogin",
        []
      );
    }
  }

  async loginUserWithProvider(
    sessionData: SessionInterface
  ): Promise<responseInterface> {
    console.log("session data", sessionData);
    const sessionModel = new SessionModel();
    const userModel = new UserModel();

    try {
      sessionModel.setId(sessionData.userId);
      sessionModel.setToken(sessionData.sessionToken);
      sessionModel.setExpirationDate({ days: 30 });

      return await sessionModel.upload();
    } catch (err) {
      return sessionModel.generateResult(
        "error",
        "Internal error, userController > userLogin",
        []
      );
    }
  }

  async logoutUser(token: string): Promise<responseInterface> {
    const sessionModel = new SessionModel();

    try {
      sessionModel.setToken(token);
      return await sessionModel.invalidateSession();
    } catch (error) {
      console.log(
        sessionModel.generateResult(
          "error",
          "Internal error userController > logoutUser",
          []
        )
      );
      return sessionModel.generateResult(
        "error",
        "An internal error occured. Sorry for any inconvenience",
        []
      );
    }
  }

  async registerUser(userData: UserInterface): Promise<responseInterface> {
    const userModel = new UserModel();
    const userVerificationModel = new UserVerificationModel();

    const newUsername = await this.generateUsername(userData.fullName!);

    if (userData.userType !== "user") {
      userModel.setEmail(userData.email);
      userModel.setUserType(userData.userType!);
      userModel.setFullName(userData.fullName!);
      userModel.setUserName(newUsername);
      if (userData.password) {
        userModel.setPassword(await userModel.hashString(userData.password));
      }

      return await userModel.upload();
    }

    const userResponse = await userModel.fetch(["email"], {
      email: userData.email,
      provider: "",
    });

    console.log("user repsonse", userResponse);

    if (userResponse.status !== "not found") {
      return {
        ...userResponse,
        status: "already registered",
        message: "This user is already registered",
      };
    }

    userVerificationModel.setEmail(userData.email);
    userVerificationModel.setFullName(userData.fullName!);
    userVerificationModel.setUserName(newUsername);
    userVerificationModel.setUserType(userData.userType as string);
    userVerificationModel.setCountry(userData.country!);

    if (userData.password) {
      userVerificationModel.setPassword(
        await userVerificationModel.hashString(userData.password)
      );
    }

    userVerificationModel.setToken(
      userVerificationModel.generateToken(48).toString("base64")
    );

    const response = await userVerificationModel.upload();

    if (response.status !== "ok") {
      return response;
    }

    const result = await userVerificationModel.sendVerificationEmail();

    return result;
  }

  async registerUserWithProvider(userData: UserInterface) {
    const userModel = new UserModel();
    const newUsername: string = await this.generateUsername(userData.fullName!);

    console.log("provider", userData.provider);

    const userResponse = await userModel.fetch(["id", "email", "provider"], {
      email: userData.email,
      user_type: "user",
    });

    const userInfo = userResponse.values[0];

    console.log("user info", userInfo, userData);

    if (userInfo && userInfo.provider !== userData.provider) {
      console.log("user invalid");
      return userModel.generateResult(
        "invalid",
        "This user is already registered",
        []
      );
    }

    console.log("ok");

    userModel.setEmail(userData.email);
    userModel.setFullName(userData.fullName!);
    userModel.setUserName(newUsername);
    userModel.setProvider(userData.provider!);

    const response = await userModel.upload();

    if (response.status !== "ok") {
      return null;
    }

    return response;
  }

  async removeUser(userInfo: {
    token?: string;
    id?: number;
  }): Promise<responseInterface> {
    const sessionModel = new SessionModel();
    const userModel = new UserModel();

    console.log("removing user", userInfo);
    try {
      if (userInfo.token) {
        sessionModel.setToken(userInfo.token);
        const response = await sessionModel.loadSession();

        if (response.status !== "ok") {
          return response;
        }

        console.log("user response", response);

        userModel.setId(response.values.id);
      } else userModel.setId(userInfo.id!);

      return await userModel.delete();
    } catch (error) {
      return userModel.generateResult(
        "error",
        "An internal error occured. We're sorry for any inconvenience",
        []
      );
    }
  }

  async checkOTPCode(userSessionData: UserSessionDataInterface): Promise<any> {
    const passwordSessionModel = new PasswordSessionModel();
    const userModel = new UserModel();
    const sessionModel = new SessionModel();

    if (!userSessionData.email || !userSessionData.otpCode) {
      return sessionModel.generateResult("error", "Invalid data", []);
    }

    try {
      passwordSessionModel.setEmail(userSessionData.email);
      passwordSessionModel.setOTPCode(userSessionData.otpCode);

      const result = await passwordSessionModel.fetch();
      await passwordSessionModel.invalidateSession();

      if (result.status !== "ok") {
        return result;
      }

      if (!result?.values[0]) {
        return passwordSessionModel.generateResult(
          "no match",
          "Code doesn't match",
          []
        );
      }

      const response = await userModel.fetch(["id"], {
        email: userSessionData.email,
      });

      sessionModel.setId(response.values[0].id);
      sessionModel.setToken(sessionModel.generateToken(32));
      sessionModel.setExpirationDate({ hours: 1 });
      const sessionUploadResult = await sessionModel.upload();

      return {
        ...sessionUploadResult,
        token: sessionModel.getToken().toString("base64"),
      };
    } catch (error) {
      console.log(
        sessionModel.generateResult(
          "error",
          "internal error at userController > checkOTPCode" + error,
          []
        )
      );

      return sessionModel.generateResult(
        "error",
        "An internal error occured. We're sorry for any inconvenience",
        []
      );
    }
  }

  async resetPassword(
    token: string | undefined,
    password: string
  ): Promise<responseInterface> {
    const userModel = new UserModel();
    const sessionModel = new SessionModel();

    sessionModel.setToken(token);

    const row = await sessionModel.loadSession();
    const userInfo = row.values;
    const email = userInfo.email;

    if (row.status !== "ok") {
      return userModel.generateResult("error", "An internal error occured", []);
    }
    userModel.setEmail(email);
    userModel.setPassword(password);
    const response = await userModel.updatePassword();

    if (response.status !== "ok") {
      return response;
    }
    return row;
  }

  async updateUserInfo(userInfo: UserProfileInterface) {
    const userModel = new UserModel();

    console.log("user info", userInfo);

    try {
      userModel.setId(userInfo.id);
      if (userInfo.email) {
        userModel.setEmail(userInfo.email);
      }

      if (userInfo.password) {
        console.log("updating user password");
        userModel.setPassword(await userModel.hashString(userInfo.password));
      }

      if (userInfo.profilePicture) {
        await userModel.setProflePhoto(userInfo.profilePicture);
      }

      if (userInfo.fullName) {
        userModel.setFullName(userInfo.fullName);
      }

      if (userInfo.country) {
        console.log("updating user country", userInfo.country);
        userModel.setCountry(userInfo.country);
      }
      return userModel.updateInfo();
    } catch (err) {
      console.log(err);
      return userModel.generateResult("error", "An internal error occured", []);
    }
  }
}
