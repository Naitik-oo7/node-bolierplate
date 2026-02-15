import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import {
  UniqueConstraintError,
  ForeignKeyConstraintError,
  ValidationError,
  DatabaseError,
  TimeoutError,
} from "sequelize";
import { AppError } from "../utils/AppError";
import logger from "../utils/logger";


export default function errorHandler(
  err: any,
  req: Request,
  res: Response,
  _next: NextFunction
) {
  const lang = (req as any).lang || "en";

  // ---------------- ZOD ----------------
  if (err instanceof ZodError) {
    return res.status(400).json({
      status: false,
      message: "Invalid payload",
      data: null,
      metadata: [
        {
          code: "VALIDATION_ERROR",
          errors: err.flatten(),
        },
      ],
    });
  }

  // ---------------- SEQUELIZE ----------------
  if (err instanceof UniqueConstraintError) {
    logOnce(err, req, "unique-constraint", "warn");

    return res.status(409).json({
      status: false,
      message: "Resource already exists",
      data: null,
      metadata: ["UNIQUE_CONSTRAINT"],
    });
  }

  if (err instanceof ForeignKeyConstraintError) {
    logOnce(err, req, "foreign-key-violation", "warn");

    return res.status(400).json({
      status: false,
      message: "Invalid reference",
      data: null,
      metadata: ["FOREIGN_KEY_VIOLATION"],
    });
  }

  if (err instanceof ValidationError) {
    logOnce(err, req, "model-validation", "warn");

    return res.status(400).json({
      status: false,
      message: err.message,
      data: null,
      metadata: ["MODEL_VALIDATION_ERROR"],
    });
  }

  if (err instanceof TimeoutError) {
    logOnce(err, req, "database-timeout");

    return res.status(503).json({
      status: false,
      message: "Service unavailable",
      data: null,
      metadata: ["DATABASE_TIMEOUT"],
    });
  }

  if (err instanceof DatabaseError) {
    logOnce(err, req, "database-error");

    return res.status(500).json({
      status: false,
      message: "Internal server error",
      data: null,
      metadata: ["DATABASE_ERROR"],
    });
  }

  // ---------------- MULTER ERROR ----------------
  if (
    err.code &&
    (err.code === "LIMIT_FILE_SIZE" ||
      err.code === "LIMIT_FILE_COUNT" ||
      err.code === "LIMIT_FIELD_KEY" ||
      err.code === "LIMIT_FIELD_VALUE" ||
      err.code === "LIMIT_FIELD_COUNT" ||
      err.code === "LIMIT_UNEXPECTED_FILE")
  ) {
    logOnce(err, req, "multer-error", "warn");

    let message = "Invalid payload";
    if (err.code === "LIMIT_FILE_SIZE") {
      message = "File too large";
    } else if (err.code === "LIMIT_FILE_COUNT") {
      message = "Too many files";
    } else if (err.code === "LIMIT_UNEXPECTED_FILE") {
      message = "Unexpected file";
    }

    return res.status(400).json({
      status: false,
      message,
      data: null,
      metadata: [err.code],
    });
  }

  // ---------------- APP ERROR ----------------
  if (err instanceof AppError) {
    logOnce(err, req, "app-error", "warn");

    const message = err.message;

    return res.status(err.statusCode).json({
      status: false,
      message,
      data: null,
      metadata: [err.code],
    });
  }

  // ---------------- FALLBACK ----------------
  logOnce(err, req, "unhandled-error");

  return res.status(500).json({
    status: false,
    message: "Internal server error",
    data: null,
    metadata: ["INTERNAL_SERVER_ERROR"],
  });
}

function logOnce(
  err: Error,
  req: Request,
  context: string,
  level: "error" | "warn" | "info" | "fatal" = "error"
) {
  (logger as any)
    .logError(
      err,
      context,
      {
        path: req.path,
        method: req.method,
        userId: (req as any).user?.id,
      },
      level
    )
    .catch(console.error);
}
