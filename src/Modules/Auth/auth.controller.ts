import { Router } from "express";
import authService from "./auth.service.js";
import validationMiddleware from "../../Middlewares/validation.middleware.js";
import AuthValidation from "./auth.validation.js";
import type {
  IAuthRequest,
  IValidationRequest,
} from "../../Common/Types/interfaces.types.js";
import type { loginBody, signUpBody } from "./auth.dto.js";
import ResponseFormatter from "../../Middlewares/response-formatter.middleware.js";
import { UnauthorizedException } from "../../Common/Utils/Errors/exception.error.js";
import type { Request } from "express";
import authenticationMiddleware from "../../Middlewares/authentication.middleware.js";
import decodeRefreshTokenMiddleware from "../../Middlewares/decodeRefreshToken.middleware.js";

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

    // Confirm Email Route
    this.authController.patch(
      "/confirm-email",
      validationMiddleware.validation(this.authValidation.confirmEmailSchema),
      ResponseFormatter(
        async (req: IValidationRequest<{ email: string; otp: string }>) => {
          const { email, otp } = req.result!;

          return await authService.confirmEmail(email, otp);
        },
      ),
    );

    // Refresh Token Route
    this.authController.post(
      "/refresh-token",
      ResponseFormatter(async (req: Request) => {
        const refreshToken = req.headers.refresh_token;

        if (typeof refreshToken !== "string" || !refreshToken)
          throw new UnauthorizedException("Refresh token is missing");

        const [prefix, token] = refreshToken.split(" ");

        if (prefix !== "Bearer" || !token)
          throw new UnauthorizedException("Invalid refresh token format");

        const result = await authService.refreshTokenService(token);

        return {
          message: result.message,
          data: { accessToken: result.accessToken },
        };
      }),
    );

    // Logout Route
    this.authController.post(
      "/logout",
      authenticationMiddleware.authenticate,
      decodeRefreshTokenMiddleware.decodeRefreshToken,
      ResponseFormatter(async (req: IAuthRequest) => {
        return await authService.logoutService(
          req.accessTokenData!,
          req.refreshTokenData!,
        );
      }),
    );

    // Forgot Password
    this.authController.post(
      "/forgot-password",
      validationMiddleware.validation(this.authValidation.forgotPasswordSchema),
      ResponseFormatter(async (req: IValidationRequest<{ email: string }>) => {
        return await authService.forgotPassword(req.result!.email);
      }),
    );

    // Verify Reset OTP
    this.authController.post(
      "/verify-reset-otp",
      validationMiddleware.validation(this.authValidation.verifyResetOTPSchema),
      ResponseFormatter(
        async (
          req: IValidationRequest<{
            email: string;
            otp: string;
          }>,
        ) => {
          const { email, otp } = req.result!;
          return await authService.verifyResetOTP(email, otp);
        },
      ),
    );

    // Reset Password
    this.authController.patch(
      "/reset-password",
      validationMiddleware.validation(this.authValidation.resetPasswordSchema),
      ResponseFormatter(
        async (
          req: IValidationRequest<{
            resetToken: string;
            newPassword: string;
          }>,
        ) => {
          const { resetToken, newPassword } = req.result!;
          return await authService.resetPassword(resetToken, newPassword);
        },
      ),
    );

    // Google Login Route
    this.authController.post(
      "/google-login",
      validationMiddleware.validation(this.authValidation.googleLoginSchema),
      ResponseFormatter(
        async (req: IValidationRequest<{ idToken: string }>) => {
          const result = await authService.googleLogin(req.result!.idToken);

          return {
            message: "Google login successful",
            data: result,
          };
        },
      ),
    );
  }
}

export default new AuthController().authController;
