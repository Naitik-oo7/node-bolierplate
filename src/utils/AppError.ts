export class AppError extends Error {
  statusCode: number;
  code: string;

  constructor(key: string, statusCode = 400) {
    super(key);
    this.statusCode = statusCode;
    this.code = key; // SAME KEY, no duplication
    Error.captureStackTrace(this, this.constructor);
  }
}
