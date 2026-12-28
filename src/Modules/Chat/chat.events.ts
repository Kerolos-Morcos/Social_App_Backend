import type { Socket } from "socket.io";
import { ChatService } from "./chat.service.ts";

export class ChatEvents {
  private chatService = new ChatService();
  constructor(private socket: Socket) {}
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

  // Send Group Message Event
  sendGroupMessageEvent() {
    this.socket.on("send-group-message", (data) => {
      this.chatService.sendGroupMessage(this.socket, data);
    });
  }

  // Get Group Chat History Event
  getGroupChatHistoryEvent() {
    this.socket.on("get-group-chat", (data) => {
      this.chatService.getGroupHistory(this.socket, data);
    });
  }

  // For Testing
  //   sayHelloEvent() {
  //     this.socket.on("say-hello", (data) => {
  //       this.chatService.sayHello(data);
  //     });
  //   }
}
