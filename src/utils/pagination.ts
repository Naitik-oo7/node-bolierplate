import { Request } from "express";

/**
 * Parse pagination parameters from request
 * @param req Express request object
 * @param defaultLimit Default items per page (default: 20)
 * @param maxLimit Maximum allowed items per page (default: 100)
 * @returns Object with page, limit, and offset
 */
export const parsePagination = (
  req: Request,
  defaultLimit: number = 20,
  maxLimit: number = 100
) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(
    maxLimit,
    Math.max(1, Number(req.query.limit) || defaultLimit)
  );
  const offset = (page - 1) * limit;

  return { page, limit, offset };
};

/**
 * Format pagination metadata for response
 */
export const formatPaginationMeta = (
  page: number,
  limit: number,
  total: number
) => ({
  page,
  limit,
  total,
  totalPages: Math.ceil(total / limit),
});
