import type { Socket } from "socket.io";
import { ChatEvents } from "./chat.events.ts";

export const chatInitiation = (socket: Socket) => {
  const chatEvents = new ChatEvents(socket);

  // Events List
  chatEvents.sendPrivateMessageEvent();
  chatEvents.getChatHistoryEvent();
  chatEvents.sendGroupMessageEvent();
  chatEvents.getGroupChatHistoryEvent();
  //   chatEvents.sayHelloEvent();
};
