import { Request, Response } from "express";
import User from "./user.model";
import { AppError } from "../../utils/AppError";
import { ok } from "../../utils/response";
import { parsePagination, formatPaginationMeta } from "../../utils/pagination";

export const getAllUsers = async (req: Request, res: Response) => {
  const { page, limit, offset } = parsePagination(req);

  const { rows: users, count } = await User.findAndCountAll({
    attributes: { exclude: ["password", "deletedAt"] },
    limit,
    offset,
  });

  return ok(res, "USERS_RETRIEVED", users, [
    formatPaginationMeta(page, limit, count),
  ]);
};

export const createUser = async (req: Request, res: Response) => {
  const { email } = req.body;

  const exists = await User.findOne({ where: { email } });
  if (exists) throw new AppError("Email already exists", 409);

  const user = await User.create(req.body);
  const data = user.toJSON();
  delete (data as any).password;

  return ok(res, "USER_CREATED", data, [], 201);
};
