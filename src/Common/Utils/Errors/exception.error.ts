import HttpAppError from "./app.error.ts";

export class BadRequestException extends HttpAppError {
  constructor(
    message: string = "Bad Request",
    data?: object | null,
    code: string = "BAD_REQUEST",
  ) {
    super(message, 400, data, code);
  }
}

export class ConflictException extends HttpAppError {
  constructor(
    message: string = "Conflict",
    data?: object | null,
    code: string = "CONFLICT",
  ) {
    super(message, 409, data, code);
  }
}

export class NotFoundException extends HttpAppError {
  constructor(
    message: string = "Not Found",
    data?: object | null,
    code: string = "NOT_FOUND",
  ) {
    super(message, 404, data, code);
  }
}

export class UnauthorizedException extends HttpAppError {
  constructor(
    message: string = "Unauthorized",
    data?: object | null,
    code: string = "UNAUTHORIZED",
  ) {
    super(message, 401, data, code);
  }
}

export class ForbiddenException extends HttpAppError {
  constructor(
    message: string = "Forbidden",
    data?: object | null,
    code: string = "FORBIDDEN",
  ) {
    super(message, 403, data, code);
  }
}

export class TooManyRequestsException extends HttpAppError {
  constructor(
    message: string = "Too Many Requests",
    data?: object | null,
    code: string = "TOO_MANY_REQUESTS",
  ) {
    super(message, 429, data, code);
  }
}

export class InternalServerErrorException extends HttpAppError {
  constructor(
    message: string = "Internal Server Error",
    data?: object | null,
    code: string = "INTERNAL_SERVER_ERROR",
  ) {
    super(message, 500, data, code);
  }
}

export class ServiceUnavailableException extends HttpAppError {
  constructor(
    message: string = "Service Unavailable",
    data?: object | null,
    code: string = "SERVICE_UNAVAILABLE",
  ) {
    super(message, 503, data, code);
  }
}
