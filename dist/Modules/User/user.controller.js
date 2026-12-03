import { Router } from "express";
import userService from "./user.service.js";
import authenticationMiddleware from "../../Middlewares/authentication.middleware.js";
import ResponseFormatter from "../../Middlewares/response-formatter.middleware.js";
import UserValidation from "./user.validation.js";
import validationMiddleware from "../../Middlewares/validation.middleware.js";
class UserController {
    userController = Router();
    userValidation = new UserValidation();
    constructor() {
        // Health Check Route
        this.userController.get("/health", (req, res) => {
            res.json({ message: "User controller is healthy" });
        });
        // Get Profile Route
        this.userController.get("/profile", authenticationMiddleware.authenticate, ResponseFormatter(async (req) => {
            return {
                message: "Profile retrieved successfully",
                data: userService.getProfile(req.authUser),
            };
        }));
        // Update Profile Route
        this.userController.patch("/update-profile", authenticationMiddleware.authenticate, validationMiddleware.validation(this.userValidation.updateProfileSchema), ResponseFormatter(async (req) => {
            return await userService.updateProfile(req.authUser, req.result);
        }));
        // Follow User
        this.userController.post("/follow/:userId", authenticationMiddleware.authenticate, validationMiddleware.validation(this.userValidation.userIdSchema), ResponseFormatter(async (req) => {
            return await userService.followUser(req.authUser, req.params.userId);
        }));
        // Unfollow User
        this.userController.delete("/unfollow/:userId", authenticationMiddleware.authenticate, validationMiddleware.validation(this.userValidation.userIdSchema), ResponseFormatter(async (req) => {
            return await userService.unfollowUser(req.authUser, req.params.userId);
        }));
        // Search Users
        this.userController.get("/search", authenticationMiddleware.authenticate, validationMiddleware.validation(this.userValidation.searchUsersSchema), ResponseFormatter(async (req) => {
            return await userService.searchUsers(req.authUser, req.result.search);
        }));
        // Suggestions Controller
        // Suggested Users
        this.userController.get("/suggestions", authenticationMiddleware.authenticate, ResponseFormatter(async (req) => {
            return await userService.suggestUsers(req.authUser);
        }));
        // Update Privacy Settings
        this.userController.patch("/privacy", authenticationMiddleware.authenticate, validationMiddleware.validation(this.userValidation.privacySchema), ResponseFormatter(async (req) => {
            return await userService.updatePrivacy(req.authUser, req.result.isPrivate);
        }));
        // Get Another User Profile
        this.userController.get("/profile/:userId", authenticationMiddleware.authenticate, validationMiddleware.validation(this.userValidation.userIdSchema), ResponseFormatter(async (req) => {
            return await userService.getUserProfile(req.authUser, req.result.userId);
        }));
    }
}
export default new UserController().userController;
