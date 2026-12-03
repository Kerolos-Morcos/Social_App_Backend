import type { RedisArgument, SetOptions } from "redis";
import { redisClient } from "../../config/redis.config.ts";

class RedisService {
  // Set
  set = async (
    key: RedisArgument,
    value: RedisArgument,
    options: SetOptions,
  ) => {
    await redisClient.set(key, value, options);
  };

  // Get
  get = async (key: RedisArgument) => {
    return await redisClient.get(key);
  };

  // Delete
  del = async (key: RedisArgument) => {
    await redisClient.del(key);
  };

  // TTL
  ttl = async (key: RedisArgument) => {
    return await redisClient.ttl(key);
  };

  // Increment
  incr = async (key: RedisArgument) => {
    return await redisClient.incr(key);
  };

  // Expiration "Seconds"
  expire = async (key: RedisArgument, expiration: number) => {
    await redisClient.expire(key, expiration);
  };

  // Clear
  clear = async () => {
    await redisClient.flushAll();
  };

  // Close
  close = async () => {
    await redisClient.quit();
  };

  // Calculating TTL
  calculateTTL = (expiration: number) => {
    // expiration - currentTime
    const currentTime = Math.floor(Date.now() / 1000); // in seconds
    return expiration - currentTime;
  };

  // Delete in One Operation
  getDel = async (key: string) => {
    return await redisClient.getDel(key);
  };
}

export default RedisService;
