import mongoose, { Types } from "mongoose";
import { conversationEnum } from "../../Common/Types/enum.ts";
import type { IConversation } from "../../Common/Types/interfaces.types.ts";

const conversationSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: Object.values(conversationEnum),
    default: conversationEnum.DIRECT,
  },
  name: String,
  members: [{ type: Types.ObjectId, ref: "User" }],
});

const Conversation = mongoose.model<IConversation>(
  "Conversation",
  conversationSchema,
);

export default Conversation;
