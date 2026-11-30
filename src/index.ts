import express from "express";
import envConfig from "./config/env.config.js";
import userController from "./Modules/User/user.controller.js";
import cors from "cors";
import { dbConnection } from "./DB/db.connection.js";
import { redisConnection } from "./Common/Clients/redis.client.js";
import authController from "./Modules/Auth/auth.controller.js";
import { GlobalErrorHandler } from "./Middlewares/global-error-handler.middleware.js";

const app: express.Application = express();
const port = envConfig.app.PORT;

function InitializeControllers(app: express.Application) {
  // Global Route Handler
  app.get("/", (req, res) => {
    res.json({ message: "Hello! Welcome to the Social App Backend." });
  });
  // Auth Controller
  app.use("/auth", authController);

  // User Controller
  app.use("/user", userController);

  // Posts Controller

  // Comments Controller

  // 404 Handler
  app.use((req, res) => {
    res.status(404).json({ message: "Route not found" });
  });

  // Global Error Handler
  app.use(new GlobalErrorHandler().globalErrorHandler);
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

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
