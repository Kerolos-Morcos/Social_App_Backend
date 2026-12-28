import { ChatEvents } from "./chat.events.js";
export const chatInitiation = (socket) => {
    const chatEvents = new ChatEvents(socket);
    // Events List
    chatEvents.sendPrivateMessageEvent();
    chatEvents.getChatHistoryEvent();
    chatEvents.sendGroupMessageEvent();
    chatEvents.getGroupChatHistoryEvent();
    //   chatEvents.sayHelloEvent();
};
