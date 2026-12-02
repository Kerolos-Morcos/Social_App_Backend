import { BadRequestException, ConflictException, UnauthorizedException, } from "../../Common/Utils/Errors/exception.error.js";
import UserRepository from "../../DB/Repositories/user.repository.js";
import OTPHandler from "../../Common/Utils/otp.utils.js";
import TokenService from "../../Common/Services/token.service.js";
import { providersEnum, tokenTypeEnum } from "../../Common/Types/enum.js";
import RedisService from "../../Common/Services/redis.service.js";
import SecurityService from "../../Common/Services/security.service.js";
import crypto from "node:crypto";
import { OAuth2Client } from "google-auth-library";
import envConfig from "../../config/env.config.js";
class AuthService {
    userRepo = new UserRepository();
    redisService = new RedisService();
    OTP = new OTPHandler();
    tokenService = new TokenService();
    googleClient = new OAuth2Client(envConfig.google.GCP_CLIENT_ID);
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
        if (!user.password)
            throw new UnauthorizedException("Invalid credentials");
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
    // Confirming Email
    confirmEmail = async (email, otp) => {
        const user = await this.userRepo.findUserByEmail(email);
        if (!user)
            throw new BadRequestException("User not found");
        if (user.isEmailVerified)
            throw new BadRequestException("Email already verified");
        const isValid = await this.OTP.verifyOTP(email, otp);
        if (!isValid)
            throw new BadRequestException("Invalid or expired OTP");
        await this.userRepo.findAndUpdateDocument({ email }, { isEmailVerified: true });
        return {
            message: "Email verified successfully",
        };
    };
    // Logout Service
    logoutService = async (accessTokenData, refreshTokenData) => {
        if (!accessTokenData.jti ||
            !accessTokenData.exp ||
            !refreshTokenData.jti ||
            !refreshTokenData.exp)
            throw new UnauthorizedException("Invalid token payload");
        if (accessTokenData._id !== refreshTokenData._id)
            throw new UnauthorizedException("Tokens mismatch");
        await Promise.all([
            this.tokenService.revokeToken(accessTokenData.jti, accessTokenData.exp, tokenTypeEnum.ACCESS_TOKEN),
            this.tokenService.revokeToken(refreshTokenData.jti, refreshTokenData.exp, tokenTypeEnum.REFRESH_TOKEN),
        ]);
        return {
            message: "Logged out successfully",
        };
    };
    // Forgot Password Service
    forgotPassword = async (email) => {
        const user = await this.userRepo.findOneDocument({
            email,
            provider: providersEnum.SYSTEM,
        });
        if (user) {
            await this.OTP.handlingOTP(email, user.firstName, "password_reset");
        }
        return {
            message: "If the account exists, an OTP has been sent",
        };
    };
    // Verify Reset OTP
    verifyResetOTP = async (email, otp) => {
        const isValid = await this.OTP.verifyOTP(email, otp, "password_reset");
        if (!isValid)
            throw new BadRequestException("Invalid or expired OTP");
        const resetToken = crypto.randomBytes(32).toString("hex");
        const hashedToken = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");
        await this.redisService.set(`password_reset_token_${hashedToken}`, email, {
            EX: 300,
        });
        return {
            message: "OTP verified successfully",
            data: { resetToken },
        };
    };
    // Reset Password
    resetPassword = async (resetToken, newPassword) => {
        const hashedToken = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");
        const email = await this.redisService.getDel(`password_reset_token_${hashedToken}`);
        if (!email)
            throw new BadRequestException("Invalid or expired reset token");
        const hashedPassword = await SecurityService.hashing(newPassword);
        const user = await this.userRepo.findAndUpdateDocument({ email, provider: providersEnum.SYSTEM }, { password: hashedPassword });
        if (!user)
            throw new BadRequestException("User not found");
        return {
            message: "Password reset successfully",
        };
    };
    // Google Login
    googleLogin = async (idToken) => {
        const clientId = envConfig.google.GCP_CLIENT_ID;
        if (!clientId)
            throw new Error("Google Client ID is missing");
        const ticket = await this.googleClient.verifyIdToken({
            idToken,
            audience: clientId,
        });
        const payload = ticket.getPayload();
        if (!payload?.email || !payload.email_verified || !payload.sub)
            throw new UnauthorizedException("Invalid Google account");
        const { email, given_name, family_name, sub } = payload;
        let user = await this.userRepo.findOneDocument({
            googleSub: sub,
            provider: providersEnum.GOOGLE,
        });
        if (!user) {
            const existingUser = await this.userRepo.findUserByEmail(email);
            if (existingUser)
                throw new ConflictException("Email is already registered");
            user = await this.userRepo.createDocument({
                email,
                firstName: (given_name?.trim() || "Google").padEnd(3, "_").slice(0, 30),
                lastName: (family_name?.trim() || "User").padEnd(3, "_").slice(0, 30),
                googleSub: sub,
                provider: providersEnum.GOOGLE,
                isEmailVerified: true,
            });
        }
        const { accessToken, refreshToken } = this.buildTokens(user);
        return { accessToken, refreshToken };
    };
}
export default new AuthService();
