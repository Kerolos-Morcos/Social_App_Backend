import { Server } from "socket.io";
import { BadRequestException } from "../Common/Utils/Errors/exception.error.js";
import TokenService from "../Common/Services/token.service.js";
import { tokenTypeEnum } from "../Common/Types/enum.js";
import { chatInitiation } from "../Modules/Chat/chat.js";
const tokenService = new TokenService();
export const connectedSockets = new Map();
let io = null;
// Socket Authentication
async function socketAuthentication(socket, next) {
    const token = socket.handshake.auth.authorization;
    const { user } = await tokenService.decodeToken({
        token,
        tokenType: tokenTypeEnum.ACCESS_TOKEN,
    });
    socket.data = { userId: user._id };
    const userTabs = connectedSockets.get(socket.data.userId);
    if (!userTabs)
        connectedSockets.set(socket.data.userId, [socket.id]);
    else
        userTabs.push(socket.id);
    console.log(connectedSockets);
    socket.emit("connected", {
        user: {
            _id: socket.data.userId,
            firstName: user.firstName,
            lastName: user.lastName,
        },
    });
    next();
}
// Socket Disconnection
function socketDisconnection(socket) {
    socket.on("disconnect", () => {
        const userId = socket.data.userId;
        let userTabs = connectedSockets.get(userId);
        if (userTabs && userTabs.length) {
            userTabs = userTabs.filter((tab) => tab !== socket.id);
            if (userTabs.length)
                connectedSockets.delete(userId);
        }
        socket.broadcast.emit("disconnect-user", { userId, socketId: socket.id });
    });
}
export const ioInitializer = (server) => {
    io = new Server(server, {
        cors: {
            origin: "*",
        },
    });
    // Middleware
    io.use(socketAuthentication);
    io.on("connection", (socket) => {
        console.log("a user connected");
        console.log(socket.id);
        // Events
        chatInitiation(socket);
        // Disconnection
        socketDisconnection(socket);
    });
};
// GET io
export const getIo = () => {
    try {
        if (!io)
            throw new BadRequestException("Socket.io is not initialized");
        return io;
    }
    catch (error) {
        console.log(error);
    }
};
