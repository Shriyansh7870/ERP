import { Router } from "express";
import * as leaveController from "../controllers/leave.controller";
import { authenticate, authorize } from "../middleware/auth";
import { ROLES } from "../config/constants";

const router = Router();

router.get(
  "/",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL, ROLES.HOD),
  leaveController.getAllLeaves
);
router.get("/:id", authenticate, leaveController.getLeaveById);
router.get("/my/:applicantId", authenticate, leaveController.getMyLeaves);
router.post("/", authenticate, leaveController.applyLeave);
router.patch(
  "/:id/status",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL, ROLES.HOD),
  leaveController.updateLeaveStatus
);

export default router;
