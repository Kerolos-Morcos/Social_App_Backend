import { redisClient } from "../../config/redis.config.js";
class RedisService {
    // Set
    set = async (key, value, options) => {
        await redisClient.set(key, value, options);
    };
    // Get
    get = async (key) => {
        return await redisClient.get(key);
    };
    // Delete
    del = async (key) => {
        await redisClient.del(key);
    };
    // TTL
    ttl = async (key) => {
        return await redisClient.ttl(key);
    };
    // Increment
    incr = async (key) => {
        return await redisClient.incr(key);
    };
    // Expiration "Seconds"
    expire = async (key, expiration) => {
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
    calculateTTL = (expiration) => {
        // expiration - currentTime
        const currentTime = Math.floor(Date.now() / 1000); // in seconds
        return expiration - currentTime;
    };
    // Delete in One Operation
    getDel = async (key) => {
        return await redisClient.getDel(key);
    };
}
export default RedisService;
