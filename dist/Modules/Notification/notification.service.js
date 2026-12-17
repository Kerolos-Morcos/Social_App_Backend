import { BadRequestException, NotFoundException, } from "../../Common/Utils/Errors/exception.error.js";
import NotificationRepository from "../../DB/Repositories/notification.repository.js";
class NotificationService {
    notificationRepo = new NotificationRepository();
    // Get All Users Notifications
    getAllUsersNotifications = async (userId) => {
        const userNotifications = await this.notificationRepo.findAllDocuments({ recipientId: userId }, null, {
            sort: { createdAt: -1 },
            populate: {
                path: "senderId",
                select: "firstName lastName profilePicture",
            },
        });
        const unseenCount = await this.notificationRepo.countDocuments({
            recipientId: userId,
            isSeen: false,
        });
        return { userNotifications, unseenCount };
    };
    // Mark Users Notification As Seen
    markNotificationAsSeen = async (notificationId, userId) => {
        const notification = await this.notificationRepo.findAndUpdateDocument({
            recipientId: userId,
            _id: notificationId,
        }, { isSeen: true });
        if (!notification)
            throw new NotFoundException("Notification not found");
        return notification;
    };
    // Mark All User Notifications As Seen
    markAllNotificationsAsSeen = async (userId) => {
        const notifications = await this.notificationRepo.updateManyDocuments({
            recipientId: userId,
            isSeen: false,
        }, { isSeen: true });
        return notifications;
    };
    // Delete A User's Notification
    deleteNotification = async (userId, notificationId) => {
        const notification = await this.notificationRepo.findAndDeleteDocument({
            _id: notificationId,
            recipientId: userId,
        });
        if (!notification)
            throw new NotFoundException("Targeted Notification Not Found");
        return notification;
    };
    // Create An Automatic Notification After Issuing A Comment Or Reply
    createNotification = async (senderId, recipientId, type, targetId) => {
        if (senderId.equals(recipientId))
            return;
        const notification = await this.notificationRepo.createDocument({
            senderId,
            recipientId,
            type,
            targetId,
        });
        return notification;
    };
    // Delete Notifications Related To Deleted Comments
    deleteNotificationsByTargetIds = async (targetIds) => {
        const notifications = await this.notificationRepo.deleteManyDocuments({
            targetId: { $in: targetIds },
        });
        return notifications;
    };
}
export default NotificationService;
