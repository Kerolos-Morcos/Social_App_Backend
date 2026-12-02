import jwt from "jsonwebtoken";
import {
  BadRequestException,
  UnauthorizedException,
} from "../Utils/Errors/exception.error.js";
import envConfig from "../../config/env.config.js";
import { roleEnum, tokenTypeEnum } from "../Types/enum.js";

import type {
  IDecodeTokenPayload,
  IGenerateTokenPayload,
  ISignature,
  ISignaturePayload,
  IVerifyTokenPayload,
  IVerifyTokenResponse,
} from "../Types/interfaces.types.js";
import UserRepository from "../../DB/Repositories/user.repository.js";
import RedisService from "./redis.service.js";
import crypto from "node:crypto";
import type { SignOptions } from "jsonwebtoken";

class TokenService {
  private jwtConfig = envConfig.jwt;
  private userRepo = new UserRepository();
  private redisService = new RedisService();

  // VIP: Single Source of truth | Generate Token - Generating JWTID
  generateToken = ({
    payload = {},
    role,
    tokenType,
    options = {},
  }: IGenerateTokenPayload): string => {
    const { secret, expiresIn } = this.getTokenConfig({
      role,
      tokenType,
    });

    return jwt.sign(payload, secret, {
      ...options,
      expiresIn: expiresIn as NonNullable<SignOptions["expiresIn"]>,
      jwtid: crypto.randomUUID(),
    });
  };

  verifyToken = ({
    token,
    secret = "",
    options = {},
  }: IVerifyTokenPayload): IVerifyTokenResponse => {
    return jwt.verify(token, secret, options);
  };

  // Verifying and Decoding token
  decodeToken = async ({ token, tokenType }: IDecodeTokenPayload) => {
    // decoding the token without verifying the signature
    const data = this.getDecodedToken(token);
    const role = data.role;
    // Get the appropriate signature based on the token type
    const { secret } = this.getTokenConfig({ role, tokenType });
    if (!secret) throw new Error("JWT secret is missing");
    const verifiedToken = this.verifyToken({ token, secret });
    if (
      typeof verifiedToken === "string" ||
      !("jti" in verifiedToken) ||
      typeof verifiedToken.jti !== "string" ||
      !verifiedToken.jti
    ) {
      throw new UnauthorizedException("Invalid Token Type.");
    }
    // Check if the token is blacklisted
    const isTokenBlacklisted = await this.redisService.get(
      `bl_${tokenType}_${verifiedToken.jti}`,
    );
    if (isTokenBlacklisted) throw new UnauthorizedException("Token is revoked");

    // Find User in DB
    const user = await this.userRepo.findDocumentById({
      _id: verifiedToken._id,
      projection: { password: 0 },
    });
    if (!user) throw new BadRequestException("User not found");

    return { user, tokenData: verifiedToken };
  };

  // Get Decoded Token
  getDecodedToken = (token = "") => {
    const data = jwt.decode(token);
    // const role = (data as { role?: string })?.role;
    if (!data || typeof data === "string" || !data.role)
      throw new BadRequestException("Invalid token payload");

    return data;
  };

  // Get Role Token Config

  getRoleTokenConfig = (role: string): ISignature => {
    switch (role) {
      case roleEnum.USER:
        return {
          ACCESS_TOKEN_SECRET: this.jwtConfig.USER_ACCESS_TOKEN_SECRET,
          REFRESH_TOKEN_SECRET: this.jwtConfig.USER_REFRESH_TOKEN_SECRET,
          ACCESS_TOKEN_EXPIRATION_TIME:
            this.jwtConfig.USER_ACCESS_TOKEN_EXPIRATION_TIME,
          REFRESH_TOKEN_EXPIRATION_TIME:
            this.jwtConfig.USER_REFRESH_TOKEN_EXPIRATION_TIME,
        };

      case roleEnum.ADMIN:
        return {
          ACCESS_TOKEN_SECRET: this.jwtConfig.ADMIN_ACCESS_TOKEN_SECRET,
          REFRESH_TOKEN_SECRET: this.jwtConfig.ADMIN_REFRESH_TOKEN_SECRET,
          ACCESS_TOKEN_EXPIRATION_TIME:
            this.jwtConfig.ADMIN_ACCESS_TOKEN_EXPIRATION_TIME,
          REFRESH_TOKEN_EXPIRATION_TIME:
            this.jwtConfig.ADMIN_REFRESH_TOKEN_EXPIRATION_TIME,
        };

      default:
        throw new BadRequestException("Invalid user role");
    }
  };

  // Get Token Signature based on role and token type
  getTokenConfig = ({ role, tokenType }: ISignaturePayload) => {
    const roleConfig = this.getRoleTokenConfig(role);

    switch (tokenType) {
      case tokenTypeEnum.ACCESS_TOKEN:
        return {
          secret: roleConfig.ACCESS_TOKEN_SECRET,
          expiresIn: roleConfig.ACCESS_TOKEN_EXPIRATION_TIME,
        };

      case tokenTypeEnum.REFRESH_TOKEN:
        return {
          secret: roleConfig.REFRESH_TOKEN_SECRET,
          expiresIn: roleConfig.REFRESH_TOKEN_EXPIRATION_TIME,
        };

      default:
        throw new BadRequestException("Invalid token type");
    }
  };

  // Revoke Token
  revokeToken = async (jti: string, exp: number, tokenType: tokenTypeEnum) => {
    const ttl = this.redisService.calculateTTL(exp);

    if (ttl <= 0) return;

    await this.redisService.set(`bl_${tokenType}_${jti}`, "1", { EX: ttl });
  };

}

export default TokenService;
