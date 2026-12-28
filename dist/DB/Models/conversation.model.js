import mongoose, { Types } from "mongoose";
import { conversationEnum } from "../../Common/Types/enum.js";
const conversationSchema = new mongoose.Schema({
    type: {
        type: String,
        enum: Object.values(conversationEnum),
        default: conversationEnum.DIRECT,
    },
    name: String,
    members: [{ type: Types.ObjectId, ref: "User" }],
});
const Conversation = mongoose.model("Conversation", conversationSchema);
export default Conversation;
