import { Router } from "express";
import * as attendanceController from "../controllers/attendance.controller";
import { authenticate, authorize } from "../middleware/auth";
import { ROLES } from "../config/constants";

const router = Router();

router.post(
  "/mark",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.FACULTY),
  attendanceController.markAttendance
);
router.get("/course/:courseId", authenticate, attendanceController.getAttendanceByCourse);
router.get("/student/:studentId", authenticate, attendanceController.getStudentAttendance);

export default router;
