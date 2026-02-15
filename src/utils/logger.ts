import winston from "winston";
import ErrorLog from "../modules/errorLog/errorLog.model";

// ---------------- LOG FORMAT ----------------
const logFormat = winston.format.combine(
  winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
  winston.format.errors({ stack: true }),
  winston.format.json()
);

// ---------------- LOGGER INSTANCE ----------------
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || "info",
  format: logFormat,
 
});

// ---------------- CONSOLE (DEV ONLY) ----------------
if (process.env.NODE_ENV !== "production") {
  logger.add(
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      ),
    })
  );
}

// ---------------- CUSTOM LOGGER TYPE ----------------
interface CustomLogger extends winston.Logger {
  logError: (
    error: Error,
    context?: string,
    meta?: any,
    level?: "error" | "warn" | "info" | "fatal"
  ) => Promise<void>;
}

// ---------------- DB LOGGER ----------------
const logErrorToDatabase = async (
  error: Error,
  context?: string,
  meta?: any,
  level: "error" | "warn" | "info" | "fatal" = "error"
) => {
  try {
    await ErrorLog.create({
      message: error.message,
      stack: error.stack,
      context: context || "unknown",
      level,
      source: "api",
      userId: meta?.userId,
      meta,
    });
  } catch (err) {
    // NEVER throw from logger
    console.error("❌ Failed to write error log to DB", err);
  }
};

// ---------------- PUBLIC METHOD ----------------
(logger as CustomLogger).logError = async (
  error: Error,
  context?: string,
  meta?: any,
  level: "error" | "warn" | "info" | "fatal" = "error"
) => {
  // File / console logs
  logger.log({
    level,
    message: error.message,
    stack: error.stack,
    context,
    meta,
  });

  // DB logging rules
  if (process.env.NODE_ENV === "production") {
    if (level === "error" || level === "warn" || level === "fatal") {
      await logErrorToDatabase(error, context, meta, level);
    }
  } else {
    await logErrorToDatabase(error, context, meta, level);
  }
};

export default logger;
