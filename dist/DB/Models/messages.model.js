import mongoose, { Types } from "mongoose";
const messageSchema = new mongoose.Schema({
    text: { type: String, required: true },
    conversationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Conversations",
        required: true,
    },
    senderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    attachments: [String],
});
const Messages = mongoose.model("Messages", messageSchema);
export default Messages;
