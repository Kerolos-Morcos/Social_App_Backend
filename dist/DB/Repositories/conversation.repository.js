import BaseRepository from "./base.repository.js";
import Conversation from "../Models/conversation.model.js";
export default class ConversationRepository extends BaseRepository {
    constructor() {
        super(Conversation);
    }
}
