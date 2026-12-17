import mongoose from "mongoose";
import { notificationTypeEnum } from "../../Common/Types/enum.js";
const notificationSchema = new mongoose.Schema({
    recipientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    senderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    type: {
        type: String,
        enum: Object.values(notificationTypeEnum),
        required: true,
    },
    targetId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Comment",
        required: true,
    },
    isSeen: {
        type: Boolean,
        default: false,
    },
}, {
    timestamps: {
        createdAt: true,
        updatedAt: false,
    },
});
notificationSchema.index({ recipientId: 1, createdAt: -1 });
notificationSchema.index({ recipientId: 1, isSeen: 1 });
notificationSchema.index({ targetId: 1 });
const Notification = mongoose.model("Notification", notificationSchema);
export default Notification;
