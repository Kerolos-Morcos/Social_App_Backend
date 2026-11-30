import TokenService from "../Common/Services/token.service.js";
import { tokenTypeEnum } from "../Common/Types/enum.js";
import { BadRequestException } from "../Common/Utils/Errors/exception.error.js";
class DecodeRefreshToken {
    decodeToken = new TokenService().decodeToken;
    decodeRefreshToken = async (req, res, next) => {
        const { refresh_token } = req.headers;
        if (typeof refresh_token !== "string" || !refresh_token)
            throw new BadRequestException("Authorization header is missing");
        // Bearer token format check
        const [prefix, token] = refresh_token.split(" ");
        if (prefix !== "Bearer" || !token) {
            throw new BadRequestException('Invalid authorization format. Expected "Bearer <token>"');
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
