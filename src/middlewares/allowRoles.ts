import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError";

/**
 * Usage:
 * allowRoles("admin")
 * allowRoles("admin", "manager")
 * allowRoles("admin", "super_admin")
 */
export const allowRoles =
  (...allowedRoles: string[]) =>
  (
    req: Request,
    _: Response,
    next: NextFunction
  ) => {
    if (!req.user) {
      next(new AppError("Unauthorized", 401));
      return;
    }

    // role MUST exist, otherwise block access
    const role = req.user.role;

    if (!role || !allowedRoles.includes(role)) {
      next(new AppError("Forbidden: insufficient permissions", 403));
      return;
    }

    next();
  };
