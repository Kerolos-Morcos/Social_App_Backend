import type { Socket } from "socket.io";
import ConversationRepository from "../../DB/Repositories/conversation.repository.ts";
import { conversationEnum } from "../../Common/Types/enum.ts";
import MessageRepository from "../../DB/Repositories/message.repository.ts";
import { getIo } from "../../Gateways/socketIo.gateway.ts";
import { BadRequestException } from "../../Common/Utils/Errors/exception.error.ts";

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

  // Join A Group
  async joinGroup(socket: Socket, targetGroupId: string) {
    let conversation = await this.conversationRepository.findOneDocument({
      _id: targetGroupId,
      type: conversationEnum.GROUP,
    });
    if (!conversation) throw new BadRequestException("Conversation Not Found");
    socket.join(conversation._id.toString());
    return conversation;
  }

  // Send Group Message
  async sendGroupMessage(socket: Socket, data: unknown) {
    const { text, targetGroupId } = data as {
      text: string;
      targetGroupId: string;
    };
    const conversation = await this.joinGroup(socket, targetGroupId);
    // Create Message
    const message = await this.messageRepository.createDocument({
      text,
      conversationId: conversation._id,
      senderId: socket.data.userId,
    });
    getIo()?.to(conversation._id.toString()).emit("message-sent", message);
  }

  // Get Group History
  async getGroupHistory(socket: Socket, targetGroupId: string) {
      const messages = await this.messageRepository.findAllDocuments({
          conversationId: targetGroupId,
      });
      socket.emit("group-chat-history", messages);
  }

  // For Testing
  //   sayHello(data: unknown) {
  //     console.log(data);
  //   }
}
