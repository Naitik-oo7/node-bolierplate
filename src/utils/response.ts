import { Response } from "express";

export const ok = (
  res: Response,
  message: string,
  data: any = null,
  metadata: any[] = [],
  statusCode = 200
) => {
  return res.status(statusCode).json({
    status: true,
    message,
    data,
    metadata,
  });
};
