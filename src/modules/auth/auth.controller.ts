import { Request, Response } from "express";
import * as jwt from "jsonwebtoken";
import User from "../users/user.model";
import { AppError } from "../../utils/AppError";
import { ok } from "../../utils/response";

function signToken(userId: number) {
  return jwt.sign({ userId }, process.env.JWT_SECRET as string, {
    expiresIn: "7d",
  });
}

// REGISTER
export const register = async (req: Request, res: Response) => {
  const { email, name, password, phone } = req.body;

  const exists = await User.findOne({ where: { email } });
  if (exists) {
    throw new AppError("Email already registered", 409);
  }

  const user = await User.create({
    email,
    name,
    password: await User.hashPassword(password),
    phone
  });

  const token = signToken(user.id);

  const data = user.toJSON();
  delete (data as any).password;

  return ok(res, "USER_REGISTERED", { token, data }, [], 201);
};

// LOGIN
export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  const user = await User.findOne({ where: { email } });
  if (!user || !(await user.validatePassword(password))) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = signToken(user.id);

  const data = user.toJSON();
  delete (data as any).password;

  return ok(res, "LOGIN_SUCCESSFUL", { token, data }, []);
};
