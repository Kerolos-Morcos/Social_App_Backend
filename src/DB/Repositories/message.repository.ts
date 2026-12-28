
import BaseRepository from "./base.repository.ts";
import type { IMessage } from "../../Common/Types/interfaces.types.ts";
import Messages from "../Models/messages.model.ts";

export default class MessageRepository extends BaseRepository<IMessage> {
  constructor() {
    super(Messages);
  }
}
