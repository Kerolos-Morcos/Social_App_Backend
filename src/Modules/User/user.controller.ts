import { Router, type Response } from "express";
import userService from "./user.service.ts";
import authenticationMiddleware from "../../Middlewares/authentication.middleware.ts";
import ResponseFormatter from "../../Middlewares/response-formatter.middleware.ts";
import UserValidation from "./user.validation.ts";
import validationMiddleware from "../../Middlewares/validation.middleware.ts";
import type {
  IValidationRequest,
  IUser,
} from "../../Common/Types/interfaces.types.ts";
import { multerUpload } from "../../Middlewares/multer.middleware.ts";
import { BadRequestException } from "../../Common/Utils/Errors/exception.error.ts";
import type { Request } from "express";
import type { IAuthRequest } from "../../Common/Types/interfaces.types.ts";

class UserController {
  public userController = Router();
  private userValidation = new UserValidation();

  constructor() {
    // Health Check Route
    this.userController.get("/health", (req, res) => {
      res.json({ message: "User controller is healthy" });
    });

    // Get All Users Route
    this.userController.get(
      "/list",
      authenticationMiddleware.authenticate,
      ResponseFormatter(async (req: IAuthRequest) => {
        return {
          message: "All users retrieved successfully",
          data: await userService.getAllUsers(),
        };
      }),
    );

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

    // Upload to S3 Bucket
    this.userController.post(
      "/upload",
      authenticationMiddleware.authenticate,
      multerUpload().single("file"),
      ResponseFormatter(async (req: IAuthRequest, res: Response) => {
        if (!req.file) new BadRequestException("No file provided");
        const result = await userService.uploadFileService(
          req.file as Express.Multer.File,
        );
        res.json({
          message: "File uploaded successfully",
          data: result,
        });
      }),
    );

    // Delete from S3 Bucket
    this.userController.delete(
      "/deleteFile",
      authenticationMiddleware.authenticate,
      ResponseFormatter(async (req: Request) => {
        const { key } = req.body;
        if (!key) throw new BadRequestException("No key provided");
        await userService.deleteFileService(key);
        return {
          message: "File deleted successfully",
        };
      }),
    );

    // Delete Many Files from S3 Bucket
    this.userController.delete(
      "/deleteManyFiles",
      authenticationMiddleware.authenticate,
      ResponseFormatter(async (req: Request) => {
        const { keys } = req.body;
        if (!keys || keys.length === 0)
          throw new BadRequestException("No keys provided");
        await userService.deleteManyFilesService(keys);
        return {
          message: "Files deleted successfully",
        };
      }),
    );

    // Upload Profile Picture
    this.userController.patch(
      "/upload-profile",
      authenticationMiddleware.authenticate,
      multerUpload().single("file"),
      ResponseFormatter(async (req: IAuthRequest) => {
        if (!req.file) throw new BadRequestException("No file provided");
        const result = await userService.uploadProfilePictureService(
          req.authUser as IUser,
          req.file as Express.Multer.File,
        );
        return {
          message: "Profile picture uploaded successfully",
          data: result,
        };
      }),
    );

    // Save Token for Push Notifications
    this.userController.patch(
      "/save-token",
      authenticationMiddleware.authenticate,
      ResponseFormatter(async (req: IAuthRequest) => {
        const { fcmToken } = req.body;
        const { _id } = req.authUser!;
        await userService.saveFcmToken(fcmToken, _id);
        return {
          message: "FCM token saved successfully",
        };
      }),
    );

    // Send Notification
    this.userController.post(
      "/send-notification",
      authenticationMiddleware.authenticate,
      ResponseFormatter(async (req: IAuthRequest) => {
        const { fcmToken } = req.authUser!;
        const { title, body } = req.body;
        await userService.sendNotification(fcmToken as string, title, body);
        return {
          message: "Notification sent successfully",
        };
      }),
    );

    // Friend Requests
    this.userController.get(
      "/list-friend-requests",
      authenticationMiddleware.authenticate,
      ResponseFormatter(async (req: IAuthRequest) => {
        return {
          message: "Chat friends retrieved successfully",
          data: await userService.getChatFriends(req.authUser!),
        };
      }),
    );

    // Group Chat Friends
    this.userController.post(
      "/create-chat-group",
      authenticationMiddleware.authenticate,
      ResponseFormatter(async (req: IAuthRequest) => {
        return await userService.createChatGroup(req.authUser!, req.body);
      }),
    );
  }
}

export default new UserController().userController;
