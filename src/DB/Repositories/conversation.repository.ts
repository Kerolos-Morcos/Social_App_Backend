
import BaseRepository from "./base.repository.ts";
import type { IConversation } from "../../Common/Types/interfaces.types.ts";
import Conversation from "../Models/conversation.model.ts";

export default class ConversationRepository extends BaseRepository<IConversation> {
  constructor() {
    super(Conversation);
  }
}
