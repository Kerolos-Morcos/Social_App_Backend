import Notification from "../Models/notification.model.js";
import BaseRepository from "./base.repository.js";
export default class NotificationRepository extends BaseRepository {
    constructor() {
        super(Notification);
    }
}
