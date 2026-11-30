import { UnauthorizedException } from "../Common/Utils/Errors/exception.error.js";
import type { RequestHandler } from "express";
import type { IAuthRequest } from "../Common/Types/interfaces.types.js";
import type { roleEnum } from "../Common/Types/enum.js";

class Authorize {
  authorize = (allowedRoles: roleEnum[]): RequestHandler => {
    return (req: IAuthRequest, res, next) => {
      if (!req.authUser) {
        throw new UnauthorizedException("User is not authenticated");
      }

      const loggedInUserRole = req.authUser.role;

      if (!allowedRoles.includes(loggedInUserRole)) {
        throw new UnauthorizedException(
          `User role '${loggedInUserRole}' is not authorized to access this resource`,
          { userRole: loggedInUserRole },
          "UNAUTHORIZED_ACCESS",
        );
      }

      next();
    };
  };
}

export default new Authorize();
