import TokenService from "../Common/Services/token.service.ts";
import { tokenTypeEnum } from "../Common/Types/enum.ts";
import { UnauthorizedException } from "../Common/Utils/Errors/exception.error.ts";
import type { RequestHandler } from "express";
import type { IAuthRequest } from "../Common/Types/interfaces.types.ts";

class AuthenticationMiddleware {
  private tokenService = new TokenService();

  authenticate: RequestHandler = async (req: IAuthRequest, res, next) => {
    const { authorization } = req.headers;
    if (!authorization) {
      throw new UnauthorizedException("Authorization header is missing");
    }

    // Bearer token format check
    const [prefix, token] = authorization.split(" ");
    if (prefix !== "Bearer" || !token) {
      throw new UnauthorizedException(
        'Invalid authorization format. Expected "Bearer <token>"',
      );
    }

    const { user, tokenData } = await this.tokenService.decodeToken({
      token,
      tokenType: tokenTypeEnum.ACCESS_TOKEN,
    });
    req.authUser = user;
    req.accessTokenData = tokenData;

    next();
  };
}

export default new AuthenticationMiddleware();
