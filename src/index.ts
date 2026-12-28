import express from "express";
import envConfig from "./config/env.config.ts";
import userController from "./Modules/User/user.controller.ts";
import cors from "cors";
import { dbConnection } from "./DB/db.connection.ts";
import { redisConnection } from "./Common/Clients/redis.client.ts";
import authController from "./Modules/Auth/auth.controller.ts";
import globalErrorHandler from "./Middlewares/global-error-handler.middleware.ts";
import postController from "./Modules/Post/post.controller.ts";
import commentController from "./Modules/Comment/comment.controller.ts";
import notificationController from "./Modules/Notification/notification.controller.ts";
import { createHandler } from "graphql-http/lib/use/express";
import { mainSchema } from "./GraphQL/main.schema.ts";
import { ioInitializer } from "./Gateways/socketIo.gateway.ts";

const app: express.Application = express();
const port = envConfig.app.PORT;

function InitializeControllers(app: express.Application) {
  // GraphQL Controller
  app.use("/graphql", createHandler({ schema: mainSchema }));

  // Global Route Handler
  app.get("/", (req, res) => {
    res.json({ message: "Hello! Welcome to the Social App Backend." });
  });
  // Auth Controller
  app.use("/auth", authController);

  // User Controller
  app.use("/user", userController);

  // Posts Controller
  app.use("/post", postController);

  // Comments Controller
  app.use("/comment", commentController);

  // Notifications Controller
  app.use("/notification", notificationController);

  // 404 Handler
  app.use((req, res) => {
    res.status(404).json({ message: "Route not found" });
  });

  // Global Error Handler
  app.use(globalErrorHandler);
}

function InitializeGlobalMiddlewares(app: express.Application) {
  const whitelist = envConfig.server.CORS_WHITELIST.split(",").map((origin) =>
    origin.trim(),
  );
  app.use(cors({ origin: whitelist }), express.json());
}

InitializeGlobalMiddlewares(app);
InitializeControllers(app);
dbConnection();
redisConnection();

const server = app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

// Socket.io
ioInitializer(server);
