import { redisClient } from "../../config/redis.config.ts";

redisClient.on("error", (error) => {
  console.error("Redis Client Error", error);
});

export const redisConnection = async () => {
  if (!redisClient.isOpen) {
    await redisClient.connect();
  }
  console.log("Redis Connection Initialized Successfully!");
};
