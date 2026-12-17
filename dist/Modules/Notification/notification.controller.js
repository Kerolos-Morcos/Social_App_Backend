import { Router } from "express";
import authenticationMiddleware from "../../Middlewares/authentication.middleware.js";
import ResponseFormatter from "../../Middlewares/response-formatter.middleware.js";
import validationMiddleware from "../../Middlewares/validation.middleware.js";
import NotificationService from "./notification.service.js";
import NotificationValidation from "./notification.validation.js";
import { Types } from "mongoose";
class NotificationController {
    notificationController = Router();
    notificationService = new NotificationService();
    notificationValidation = new NotificationValidation();
    constructor() {
        // Get All Users Notifications Controller
        this.notificationController.get("/all-notifications", authenticationMiddleware.authenticate, ResponseFormatter(async (req) => {
            const notifications = await this.notificationService.getAllUsersNotifications(req.authUser._id);
            return {
                message: "Users notifications retrieved successfully",
                data: notifications,
            };
        }));
        // Mark Notification As Seen Controller
        this.notificationController.patch("/:notificationId/seen", authenticationMiddleware.authenticate, validationMiddleware.validation(this.notificationValidation.notificationIdSchema), ResponseFormatter(async (req) => {
            const notification = await this.notificationService.markNotificationAsSeen(new Types.ObjectId(req.result.notificationId), req.authUser._id);
            return {
                message: "Notification Marked As Seen successfully",
                data: notification,
            };
        }));
        // Mark All Notifications As Seen Controller
        this.notificationController.patch("/seen-all", authenticationMiddleware.authenticate, ResponseFormatter(async (req) => {
            const updatedNotifications = await this.notificationService.markAllNotificationsAsSeen(req.authUser._id);
            return {
                message: "All Notifications marked as seen successfully",
                data: updatedNotifications,
            };
        }));
        // Delete Notification Controller
        this.notificationController.delete("/:notificationId", authenticationMiddleware.authenticate, validationMiddleware.validation(this.notificationValidation.notificationIdSchema), ResponseFormatter(async (req) => {
            const deletedNotification = await this.notificationService.deleteNotification(req.authUser._id, new Types.ObjectId(req.result.notificationId));
            return {
                message: "Notification deleted successfully",
                data: deletedNotification,
            };
        }));
    }
}
export default new NotificationController().notificationController;
