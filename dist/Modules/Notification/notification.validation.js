import { z } from "zod";
class NotificationValidation {
    // Notification Validation
    notificationIdSchema = z.strictObject({
        notificationId: z.string().regex(/^[a-fA-F0-9]{24}$/, {
            message: "Invalid Notification ID",
        }),
    });
}
export default NotificationValidation;
