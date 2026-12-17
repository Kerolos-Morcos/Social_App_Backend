import Notification from "../Models/notification.model.ts";
import BaseRepository from "./base.repository.ts";
import type { INotification } from "../../Common/Types/interfaces.types.ts";

export default class NotificationRepository extends BaseRepository<INotification> {
  constructor() {
    super(Notification);
  }
}
