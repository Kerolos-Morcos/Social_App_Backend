import { Server, type Socket } from "socket.io";
import type { Server as HttpServer } from "node:http";
import { BadRequestException } from "../Common/Utils/Errors/exception.error.ts";
import TokenService from "../Common/Services/token.service.ts";
import { tokenTypeEnum } from "../Common/Types/enum.ts";
import { chatInitiation } from "../Modules/Chat/chat.ts";

const tokenService = new TokenService();
export const connectedSockets = new Map<string, string[]>();
let io: Server | null = null;

// Socket Authentication
async function socketAuthentication(socket: Socket, next: Function) {
  const token = socket.handshake.auth.authorization;
  const { user } = await tokenService.decodeToken({
    token,
    tokenType: tokenTypeEnum.ACCESS_TOKEN,
  });
  socket.data = { userId: user._id };

  const userTabs = connectedSockets.get(socket.data.userId);
  if (!userTabs) connectedSockets.set(socket.data.userId, [socket.id]);
  else userTabs.push(socket.id);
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
function socketDisconnection(socket: Socket) {
  socket.on("disconnect", () => {
    const userId = socket.data.userId;
    let userTabs = connectedSockets.get(userId);
    if (userTabs && userTabs.length) {
      userTabs = userTabs.filter((tab) => tab !== socket.id);
      if (userTabs.length) connectedSockets.delete(userId);
    }
    socket.broadcast.emit("disconnect-user", { userId, socketId: socket.id });
  });
}
export const ioInitializer = (server: HttpServer) => {
  io = new Server(server, {
    cors: {
      origin: "*",
    },
  });

  // Middleware
  io.use(socketAuthentication);

  io.on("connection", (socket: Socket) => {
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
    if (!io) throw new BadRequestException("Socket.io is not initialized");
    return io;
  } catch (error) {
    console.log(error);
  }
};
