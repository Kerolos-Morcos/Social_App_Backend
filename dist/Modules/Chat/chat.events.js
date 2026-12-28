import { ChatService } from "./chat.service.js";
export class ChatEvents {
    socket;
    chatService = new ChatService();
    constructor(socket) {
        this.socket = socket;
    }
    // Send Private Message Event
    sendPrivateMessageEvent() {
        this.socket.on("send-private-message", (data) => {
            this.chatService.sendPrivateMessage(this.socket, data);
        });
    }
    // Get Chat History Event
    getChatHistoryEvent() {
        this.socket.on("get-chat-history", (data) => {
            this.chatService.getChatHistory(this.socket, data);
        });
    }
}
