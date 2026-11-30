import { BadRequestException, ConflictException, } from "../../Common/Utils/Errors/exception.error.js";
import UserRepository from "../../DB/Repositories/user.repository.js";
import OTPHandler from "../../Common/Utils/otp.utils.js";
import TokenService from "../../Common/Services/token.service.js";
import { providersEnum, tokenTypeEnum } from "../../Common/Types/enum.js";
import RedisService from "../../Common/Services/redis.service.js";
import SecurityService from "../../Common/Services/security.service.js";
class AuthService {
    userRepo = new UserRepository();
    redisService = new RedisService();
    OTP = new OTPHandler();
    tokenService = new TokenService();
    buildTokens = (user) => {
        const tokenPayload = {
            _id: user._id,
            email: user.email,
            role: user.role,
        };
        const role = user.role;
        const accessToken = this.tokenService.generateToken({
            payload: tokenPayload,
            role,
            tokenType: tokenTypeEnum.ACCESS_TOKEN,
        });
        const refreshToken = this.tokenService.generateToken({
            payload: tokenPayload,
            role,
            tokenType: tokenTypeEnum.REFRESH_TOKEN,
        });
        return { accessToken, refreshToken };
    };
    async signUp(body) {
        const { firstName, lastName, email, password, gender, age, phoneNumber } = body;
        const isEmailExists = await this.userRepo.findUserByEmail(email);
        if (isEmailExists)
            throw new ConflictException("Email already exists", { duplicatedEmail: email }, "DUPLICATED_EMAIL");
        // Encrypt phoneNumber Before Saving To DB
        let encryptedPhoneNumber;
        if (phoneNumber)
            encryptedPhoneNumber = SecurityService.encrypt(phoneNumber);
        // Hashing password before saving to the database
        const hashedPassword = await SecurityService.hashing(password);
        await this.OTP.handlingOTP(email, firstName);
        const user = await this.userRepo.createDocument({
            firstName,
            lastName,
            email,
            password: hashedPassword,
            gender,
            age,
            phoneNumber: encryptedPhoneNumber || undefined,
        });
        return user;
    }
    // Login User Service
    loginUserService = async (body) => {
        const { email, password } = body;
        const user = await this.userRepo.findOneDocument({
            email,
            provider: providersEnum.SYSTEM,
        });
        if (!user)
            throw new Error("User not found");
        // Check if user is blocked
        const blockKey = `login_block_${user._id}`;
        const attemptsKey = `login_attempts_${user._id}`;
        const isBlocked = await this.redisService.get(blockKey);
        if (isBlocked)
            throw new BadRequestException("Bad Request", { data: "User is blocked" }, "USER_BLOCKED");
        // Verify the password
        const isMatch = await SecurityService.verifying(user.password, password);
        if (!isMatch) {
            // Increment login attempts
            const attempts = await this.redisService.incr(attemptsKey);
            if (attempts === 1) {
                await this.redisService.expire(attemptsKey, 120);
            }
            if (attempts >= 5) {
                await this.redisService.set(blockKey, "1", { EX: 300 });
                await this.redisService.del(attemptsKey);
                throw new BadRequestException("Bad Request", { data: "User is blocked" }, "USER_BLOCKED");
            }
            throw new BadRequestException("Bad Request", { body: "Invalid email or password" }, "INVALID_CREDENTIALS");
        }
        await this.redisService.del(attemptsKey);
        if (user.isTwoFactorEnabled) {
            await this.OTP.handlingOTP(email, user.firstName, "two_factor_login");
            return { message: "2FA verification required", requiresTwoFactor: true };
        }
        const { accessToken, refreshToken } = this.buildTokens(user);
        return { user, accessToken, refreshToken };
    };
    // Refresh Token Service
    refreshTokenService = async (userRefreshToken) => {
        const { user } = await this.tokenService.decodeToken({
            token: userRefreshToken,
            tokenType: tokenTypeEnum.REFRESH_TOKEN,
        });
        // const { accessToken } = buildTokens(user);
        const tokenPayload = { _id: user._id, email: user.email, role: user.role };
        const role = user.role;
        const accessToken = this.tokenService.generateToken({
            payload: tokenPayload,
            role,
            tokenType: tokenTypeEnum.ACCESS_TOKEN,
        });
        return { message: "Access token refreshed successfully", accessToken };
    };
}
export default new AuthService();
