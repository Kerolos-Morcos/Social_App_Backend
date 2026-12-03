import { UnauthorizedException } from "../Common/Utils/Errors/exception.error.js";
class Authorize {
    authorize = (allowedRoles) => {
        return (req, res, next) => {
            if (!req.authUser) {
                throw new UnauthorizedException("User is not authenticated");
            }
            const loggedInUserRole = req.authUser.role;
            if (!allowedRoles.includes(loggedInUserRole)) {
                throw new UnauthorizedException(`User role '${loggedInUserRole}' is not authorized to access this resource`, { userRole: loggedInUserRole }, "UNAUTHORIZED_ACCESS");
            }
            next();
        };
    };
}
export default new Authorize();
