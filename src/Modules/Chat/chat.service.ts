import type { Socket } from "socket.io";
import ConversationRepository from "../../DB/Repositories/conversation.repository.ts";
import { conversationEnum } from "../../Common/Types/enum.ts";
import MessageRepository from "../../DB/Repositories/message.repository.ts";
import { getIo } from "../../Gateways/socketIo.gateway.ts";

export class ChatService {
  private conversationRepository = new ConversationRepository();
  private messageRepository = new MessageRepository();

  // Join Private Chat
  async joinPrivateChat(socket: Socket, targetUserId: string) {
    let conversation;
    conversation = await this.conversationRepository.findOneDocument({
      type: conversationEnum.DIRECT,
      members: { $all: [socket.data.userId, targetUserId] },
    });
    if (!conversation) {
      conversation = await this.conversationRepository.createDocument({
        type: conversationEnum.DIRECT,
        members: [socket.data.userId, targetUserId],
      });
    }
    socket.join(conversation._id.toString());
    return conversation;
  }

  // Send Direct Message
  async sendPrivateMessage(socket: Socket, data: unknown) {
    const { text, targetUserId } = data as {
      text: string;
      targetUserId: string;
    };
    const conversation = await this.joinPrivateChat(socket, targetUserId);
    // Create Message
    const message = await this.messageRepository.createDocument({
      text,
      conversationId: conversation._id,
      senderId: socket.data.userId,
    });
    // Emit Message
    getIo()?.to(conversation._id.toString()).emit("message-sent", message);
  }

  // Get Chat History
  async getChatHistory(socket: Socket, targetUserId: string) {
    const conversation = await this.joinPrivateChat(socket, targetUserId);
    const history = await this.messageRepository.findAllDocuments({
      conversationId: conversation._id,
    });
    socket.emit("chat-history", history);
  }

  // For Testing
  //   sayHello(data: unknown) {
  //     console.log(data);
  //   }
}
