import TokenService from "../Common/Services/token.service.js";
import { tokenTypeEnum } from "../Common/Types/enum.js";
import { UnauthorizedException } from "../Common/Utils/Errors/exception.error.js";
class AuthenticationMiddleware {
    tokenService = new TokenService();
    authenticate = async (req, res, next) => {
        const { authorization } = req.headers;
        if (!authorization) {
            throw new UnauthorizedException("Authorization header is missing");
        }
        // Bearer token format check
        const [prefix, token] = authorization.split(" ");
        if (prefix !== "Bearer" || !token) {
            throw new UnauthorizedException('Invalid authorization format. Expected "Bearer <token>"');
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
