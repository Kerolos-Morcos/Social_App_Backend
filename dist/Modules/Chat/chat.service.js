import ConversationRepository from "../../DB/Repositories/conversation.repository.js";
import { conversationEnum } from "../../Common/Types/enum.js";
import MessageRepository from "../../DB/Repositories/message.repository.js";
import { getIo } from "../../Gateways/socketIo.gateway.js";
export class ChatService {
    conversationRepository = new ConversationRepository();
    messageRepository = new MessageRepository();
    // Join Private Chat
    async joinPrivateChat(socket, targetUserId) {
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
    async sendPrivateMessage(socket, data) {
        const { text, targetUserId } = data;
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
    async getChatHistory(socket, targetUserId) {
        const conversation = await this.joinPrivateChat(socket, targetUserId);
        const history = await this.messageRepository.findAllDocuments({
            conversationId: conversation._id,
        });
        socket.emit("chat-history", history);
    }
}
