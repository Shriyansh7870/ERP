import { Router } from "express";
import * as timetableController from "../controllers/timetable.controller";
import { authenticate, authorize } from "../middleware/auth";
import { ROLES } from "../config/constants";

const router = Router();

router.get("/", authenticate, timetableController.getAllTimetables);
router.get("/:id", authenticate, timetableController.getTimetableById);
router.post(
  "/",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.HOD),
  timetableController.createTimetable
);
router.put(
  "/:id",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.HOD),
  timetableController.updateTimetable
);
router.delete(
  "/:id",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN),
  timetableController.deleteTimetable
);

export default router;
