import { Router } from "express";
import authService from "./auth.service.js";
import validationMiddleware from "../../Middlewares/validation.middleware.js";
import AuthValidation from "./auth.validation.js";
import type { IValidationRequest } from "../../Common/Types/interfaces.types.js";
import type { loginBody, signUpBody } from "./auth.dto.js";
import ResponseFormatter from "../../Middlewares/response-formatter.middleware.js";

class AuthController {
  public authController = Router();
  private authValidation = new AuthValidation();

  constructor() {
    // Register Route
    this.authController.post(
      "/register",
      validationMiddleware.validation(this.authValidation.registerSchema),
      ResponseFormatter(async (req: IValidationRequest<signUpBody>) => {
        const result = await authService.signUp(req.result!);

        return {
          statusCode: 201,
          message: "User registered successfully",
          data: result,
        };
      }),
    );

    // Login Route
    this.authController.post(
      "/login",
      validationMiddleware.validation(this.authValidation.loginSchema),
      ResponseFormatter(async (req: IValidationRequest<loginBody>) => {
        const result = await authService.loginUserService(req.result!);
        const check2FA = result.requiresTwoFactor;

        return {
          statusCode: 200,
          message: check2FA
            ? "Required 2FA to login"
            : "User logged in successfully",
          data: result,
        };
      }),
    );
  }
}

export default new AuthController().authController;
