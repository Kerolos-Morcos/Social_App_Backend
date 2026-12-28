import BaseRepository from "./base.repository.js";
import Messages from "../Models/messages.model.js";
export default class MessageRepository extends BaseRepository {
    constructor() {
        super(Messages);
    }
}
