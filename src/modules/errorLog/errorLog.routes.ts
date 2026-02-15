import express from "express";
import {
  getAllErrorLogs,
  clearErrorLogs,
  testErrorLog,
} from "./errorLog.controller";
import { asyncWrapper } from "../../utils/asyncWrapper";
import { allowRoles } from "../../middlewares/allowRoles";
import { authMiddleware } from "middlewares/auth";

const router = express.Router();

// Routes for error logs (typically only accessible by admins)
router.get(
  "/",
  authMiddleware,
  allowRoles("admin"),
  asyncWrapper(getAllErrorLogs)
);

router.delete(
  "/",
  authMiddleware,
  allowRoles("admin"),
  asyncWrapper(clearErrorLogs)
);

// Test route for error logging functionality
router.post("/test", asyncWrapper(testErrorLog));

export default router;
