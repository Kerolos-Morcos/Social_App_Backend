import TokenService from "../Common/Services/token.service.ts";
import { tokenTypeEnum } from "../Common/Types/enum.ts";
import type { IAuthRequest } from "../Common/Types/interfaces.types.ts";
import { BadRequestException } from "../Common/Utils/Errors/exception.error.ts";
import type { RequestHandler } from "express";

class DecodeRefreshToken {
  private decodeToken = new TokenService().decodeToken;
  decodeRefreshToken: RequestHandler = async (req: IAuthRequest, res, next) => {
    const { refresh_token } = req.headers;
    if (typeof refresh_token !== "string" || !refresh_token)
      throw new BadRequestException("Authorization header is missing");

    // Bearer token format check
    const [prefix, token] = refresh_token.split(" ");
    if (prefix !== "Bearer" || !token) {
      throw new BadRequestException(
        'Invalid authorization format. Expected "Bearer <token>"',
      );
    }

    const { tokenData } = await this.decodeToken({
      token,
      tokenType: tokenTypeEnum.REFRESH_TOKEN,
    });
    req.refreshTokenData = tokenData;

    next();
  };
}

export default new DecodeRefreshToken();
