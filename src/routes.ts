import { Express, Request, Response } from "express";
import {
  UserInterface,
  UserLoginInterface,
  UserProfileInterface,
} from "@/interfaces/userInterface";
import UserController from "@/controllers/UserController";
import { parse } from "cookie";
import responseInterface from "./interfaces/responseInterface";

export default function getRoutes(app: Express) {
  const userController = new UserController();

  app.get("/auth/register", async (req: Request, res: Response) => {
    if (req.method == "POST") {
      const userData: UserInterface = req.body;
      const response = await userController.registerUser(userData);

      if (response.status !== "ok") {
        return res.status(500).json(response);
      }

      return res.status(200).json(response);
    }
  });

  app.post("/auth/login", async (req: Request, res: Response) => {
    if (req.method == "POST") {
      const userData: UserLoginInterface = req.body;
      const response: any = await userController.loginUser(userData);

      const cookieName =
        userData.userType === "user" ? "authToken" : "authTokenAdmin";

      if (response.token) {
        console.log("setting cookie", cookieName);
        res.setHeader(
          "Set-cookie",
          `${cookieName}=${
            response.token
          }; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${
            30 * 24 * 60 * 60
          }`
        );
      }
      return res.status(200).json(response);
    }
  });

  app.get("/auth/logout", async (req: Request, res: Response) => {
    const cookies = parse(req.headers.cookie || "");
    const type = req.body.type;
    const authToken =
      type === "user"
        ? cookies.authToken
          ? cookies["authToken"]
          : cookies["next-auth.session-token"]
        : cookies.authTokenAdmin;

    const userController = new UserController();
    const response = await userController.logoutUser(authToken as string);

    console.log("type", type);
    console.log("logout response", response);

    if (response.status === "ok") {
      if (type === "user") {
        res.setHeader("Set-cookie", [
          `authToken=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${0}`,
          `next-auth.session-token=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${0}`,
        ]);
      } else {
        res.setHeader("Set-cookie", [
          `authTokenAdmin=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${0}`,
        ]);
      }
    }

    return res.status(200).json(response);
  });

  app.post("/auth/reset-password", async (req: Request, res: Response) => {
    const cookies = parse(req.headers.cookie || "");
    const otpToken: string | undefined = req.body.token;
    const password = req.body.password;
    const userController = new UserController();
    const response = await userController.resetPassword(otpToken, password);

    if (response.status !== "ok") {
      return res.status(500).json(response);
    }
    return res.status(200).json(response);
  });

  app.post("/auth/token_verification", async (req: Request, res: Response) => {
    const userController = new UserController();
    const result = await userController.confirmUser(req.body.token);

    if (result.status === "ok") {
      res.status(200).json(result);
    } else {
      res.status(500).json(result);
    }
  });

  app.post("/auth/update_profile_info", async (req: Request, res: Response) => {
    const userPreferences: UserProfileInterface = req.body;
    const userController = new UserController();

    const response = await userController.updateUserInfo(userPreferences);

    return res.status(200).json(response);
  });

  app.post("/auth/forgot_password", async (req: Request, res: Response) => {
    const userController = new UserController();

    console.log("body", req.body);
    const response: responseInterface = await userController.forgotPassword(
      req.body
    );

    if (response.status === "not found") {
      return res.status(404).json(response);
    }

    return res.status(200).json(response);
  });

  app.post("/auth/delete_user", async (req: Request, res: Response) => {
    const userController = new UserController();
    const response = await userController.removeUser({ id: req.body.id });

    if (response.message !== "ok") {
      return res.status(500).json(response);
    }

    return res.status(200).json(response);
  });

  app.post("/auth/delete_account", async (req: Request, res: Response) => {
    const cookies = parse(req.headers.cookie || "");
    const type = req.body.type;
    const authToken =
      type === "user"
        ? cookies.authToken
          ? cookies["authToken"]
          : cookies["next-auth.session-token"]
        : cookies.authTokenAdmin;

    const userController = new UserController();

    const userDeleteResponse = await userController.removeUser({
      token: authToken as string,
    });

    if (userDeleteResponse.status !== "ok") {
      return res.status(500).json(userDeleteResponse);
    }

    const userLogoutResponse = await userController.logoutUser(
      authToken as string
    );

    if (userLogoutResponse.status !== "ok") {
      return res.status(500).json(userLogoutResponse);
    }
    if (type === "user") {
      res.setHeader("Set-cookie", [
        `authToken=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${0}`,
        `next-auth.session-token=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${0}`,
      ]);
    } else {
      res.setHeader("Set-cookie", [
        `authTokenAdmin=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${0}`,
      ]);
    }

    return res.status(200).json(userDeleteResponse);
  });

  app.get("/auth/check_session_admin", async (req: Request, res: Response) => {
    const cookies = parse(req.headers.cookie || "");
    const authTokenAdmin = cookies.authTokenAdmin;

    const presentToken: string | null = authTokenAdmin ? authTokenAdmin : null;

    if (!presentToken) {
      return res.status(200).json({ error: "Unauthorized - No token found" });
    }

    return res.status(200).json({ message: "Authenticated" });
  });

  app.get("/auth/check_session", async (req: Request, res: Response) => {
    const cookies = parse(req.headers.cookie || "");
    const authToken = cookies.authToken;
    const nextToken = cookies["next-auth.session-token"];

    const presentToken: string | null = authToken
      ? authToken
      : nextToken
      ? nextToken
      : null;

    if (!presentToken) {
      return res.status(200).json({ error: "Unauthorized - No token found" });
    }

    return res.status(200).json({ message: "Authenticated" });
  });

  app.post("/auth/check_otp_code", async (req: Request, res: Response) => {
    const userController = new UserController();
    const response: any = await userController.checkOTPCode(req.body);

    if (response.token) {
      res.setHeader(
        "Set-cookie",
        `otpToken=${
          response.token
        }; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${
          7 * 24 * 60 * 60
        }`
      );
    }
    res.status(200).json(response);
  });
}
