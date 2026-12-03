import { Router } from "express";
import userService from "./user.service.ts";
import authenticationMiddleware from "../../Middlewares/authentication.middleware.ts";
import ResponseFormatter from "../../Middlewares/response-formatter.middleware.ts";
import type { IAuthRequest } from "../../Common/Types/interfaces.types.ts";
import UserValidation from "./user.validation.ts";
import validationMiddleware from "../../Middlewares/validation.middleware.ts";
import type {
  IValidationRequest,
  IUser,
} from "../../Common/Types/interfaces.types.ts";

class UserController {
  public userController = Router();
  private userValidation = new UserValidation();

  constructor() {
    // Health Check Route
    this.userController.get("/health", (req, res) => {
      res.json({ message: "User controller is healthy" });
    });

    // Get Profile Route
    this.userController.get(
      "/profile",
      authenticationMiddleware.authenticate,
      ResponseFormatter(async (req: IAuthRequest) => {
        return {
          message: "Profile retrieved successfully",
          data: userService.getProfile(req.authUser!),
        };
      }),
    );

    // Update Profile Route
    this.userController.patch(
      "/update-profile",
      authenticationMiddleware.authenticate,
      validationMiddleware.validation(this.userValidation.updateProfileSchema),
      ResponseFormatter(
        async (req: IAuthRequest & IValidationRequest<Partial<IUser>>) => {
          return await userService.updateProfile(req.authUser!, req.result!);
        },
      ),
    );

    // Follow User
    this.userController.post(
      "/follow/:userId",
      authenticationMiddleware.authenticate,
      validationMiddleware.validation(this.userValidation.userIdSchema),
      ResponseFormatter(async (req: IAuthRequest) => {
        return await userService.followUser(
          req.authUser!,
          req.params.userId as string,
        );
      }),
    );

    // Unfollow User
    this.userController.delete(
      "/unfollow/:userId",
      authenticationMiddleware.authenticate,
      validationMiddleware.validation(this.userValidation.userIdSchema),
      ResponseFormatter(async (req: IAuthRequest) => {
        return await userService.unfollowUser(
          req.authUser!,
          req.params.userId as string,
        );
      }),
    );

    // Search Users
    this.userController.get(
      "/search",
      authenticationMiddleware.authenticate,
      validationMiddleware.validation(this.userValidation.searchUsersSchema),
      ResponseFormatter(
        async (req: IAuthRequest & IValidationRequest<{ search: string }>) => {
          return await userService.searchUsers(
            req.authUser!,
            req.result!.search,
          );
        },
      ),
    );

    // Suggestions Controller
    // Suggested Users
    this.userController.get(
      "/suggestions",
      authenticationMiddleware.authenticate,
      ResponseFormatter(async (req: IAuthRequest) => {
        return await userService.suggestUsers(req.authUser!);
      }),
    );

    // Update Privacy Settings
    this.userController.patch(
      "/privacy",
      authenticationMiddleware.authenticate,
      validationMiddleware.validation(this.userValidation.privacySchema),
      ResponseFormatter(
        async (
          req: IAuthRequest & IValidationRequest<{ isPrivate: boolean }>,
        ) => {
          return await userService.updatePrivacy(
            req.authUser!,
            req.result!.isPrivate,
          );
        },
      ),
    );

    // Get Another User Profile
    this.userController.get(
      "/profile/:userId",
      authenticationMiddleware.authenticate,
      validationMiddleware.validation(this.userValidation.userIdSchema),
      ResponseFormatter(
        async (req: IAuthRequest & IValidationRequest<{ userId: string }>) => {
          return await userService.getUserProfile(
            req.authUser!,
            req.result!.userId,
          );
        },
      ),
    );
  }
}

export default new UserController().userController;
