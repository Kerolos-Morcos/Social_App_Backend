import type { IValidationRequest } from "../Common/Types/interfaces.types.ts";
import { BadRequestException } from "../Common/Utils/Errors/exception.error.ts";
import type { ZodType } from "zod";
import type { RequestHandler } from "express";

class ValidationMiddleware {
  validation = (schema: ZodType): RequestHandler => {
    return (req: IValidationRequest, res, next) => {
      const data = {
        ...req.params,
        ...req.query,
        ...req.body,
      };
      const validationResult = schema.safeParse(data);
      if (!validationResult.success) {
        throw new BadRequestException(
          "Invalid data",
          validationResult.error?.issues,
          "INVALID_DATA",
        );
      }
      req.result = validationResult.data;
      next();
    };
  };
}

export default new ValidationMiddleware();
