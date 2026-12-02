import crypto from "node:crypto";
import { OTPExpirationTime } from "../Types/enum.js";
import securityService from "../Services/security.service.js";
import { eventEmitter } from "../Services/email.service.js";
import RedisService from "../Services/redis.service.js";
class OTPHandler {
    generateOTP = () => crypto.randomInt(100000, 1000000).toString();
    hashing = securityService.hashing;
    redisService = new RedisService();
    async handlingOTP(email, firstName, purpose = "email_verification") {
        // Generate OTP
        const otp = this.generateOTP();
        // Hash OTP
        const hashedOTP = await this.hashing(otp);
        // Set OTP in Redis
        await this.redisService.set(`${purpose}_${email}`, hashedOTP, {
            EX: OTPExpirationTime,
        });
        // Sending Email Verification
        eventEmitter.emit("sendMailEvent", {
            to: email,
            firstName,
            otp,
        });
    }
    async verifyOTP(email, otp, purpose = "email_verification") {
        const key = `${purpose}_${email}`;
        const hashedOTP = await this.redisService.get(key);
        if (!hashedOTP)
            return false;
        const isMatch = await securityService.verifying(hashedOTP, otp);
        if (!isMatch)
            return false;
        await this.redisService.del(key);
        return true;
    }
}
export default OTPHandler;
