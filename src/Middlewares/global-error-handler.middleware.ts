import type { ErrorRequestHandler } from "express";

class GlobalErrorHandler {
  globalErrorHandler: ErrorRequestHandler = (err, req, res, next) => {
    if (res.headersSent) return next(err);

    const statusCode = err.statusCode || 500;

    res.status(statusCode).json({
      success: false,
      message: err.message || "Internal server error",
      errorBody: err.data,
      statusCode,
      code: err.code,
    });
  };
}

export default new GlobalErrorHandler().globalErrorHandler;
