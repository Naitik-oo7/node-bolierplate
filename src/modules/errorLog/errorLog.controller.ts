import { Request, Response } from "express";
import ErrorLog from "./errorLog.model";
import { ok } from "../../utils/response";
import { Op } from "sequelize";
import logger from "../../utils/logger";
import { parsePagination, formatPaginationMeta } from "../../utils/pagination";

export const getAllErrorLogs = async (req: Request, res: Response) => {
  const { page, limit, offset } = parsePagination(req);

  const whereClause: any = {};
  if (req.query.context)
    whereClause.context = { [Op.iLike]: `%${req.query.context}%` };
  if (req.query.level) whereClause.level = req.query.level;

  const { rows: errorLogs, count } = await ErrorLog.findAndCountAll({
    where: whereClause,
    order: [["createdAt", "DESC"]],
    limit,
    offset,
    attributes: { exclude: ["deletedAt"] },
  });

  return ok(res, "ERROR_LOGS_RETRIEVED", errorLogs, [
    formatPaginationMeta(page, limit, count),
  ]);
};

export const clearErrorLogs = async (req: Request, res: Response) => {
  // Note: This will hard delete all error logs since truncate is used
  await ErrorLog.destroy({
    where: {},
    truncate: true, // This is faster than deleting all records individually
  });

  return ok(res, "ERROR_LOGS_CLEARED", null);
};

// Test endpoint to trigger an error log
export const testErrorLog = async (req: Request, res: Response) => {
  // Create a test error
  const testError = new Error("This is a test error for logging");

  // Log the error using our logger
  await (logger as any).logError(testError, "test-error", undefined, "error");

  return ok(res, "TEST_ERROR_LOGGED", {
    message: "Test error has been logged to both file and database",
  });
};
