import type { ErrorRequestHandler } from "express";

export class GlobalErrorHandler {
  globalErrorHandler: ErrorRequestHandler = (err, req, res, next) => {
    return res.status(err.statusCode || 500).json({
      message: err.message || "Internal server error",
      errorBody: err.data,
      statusCode: err.statusCode,
      code: err.code,
    });
  };
}
