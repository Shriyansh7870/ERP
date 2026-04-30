import { Router } from "express";
import * as examController from "../controllers/exam.controller";
import { authenticate, authorize } from "../middleware/auth";
import { ROLES } from "../config/constants";

const router = Router();

router.get("/", authenticate, examController.getAllExams);
router.get("/:id", authenticate, examController.getExamById);
router.post(
  "/",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.HOD, ROLES.FACULTY),
  examController.createExam
);
router.put(
  "/:id",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.HOD, ROLES.FACULTY),
  examController.updateExam
);
router.delete(
  "/:id",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN),
  examController.deleteExam
);

// Results
router.post(
  "/results",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.HOD, ROLES.FACULTY),
  examController.addResults
);
router.get("/results/exam/:examId", authenticate, examController.getResultsByExam);
router.get("/results/student/:studentId", authenticate, examController.getStudentResults);
router.patch(
  "/results/publish/:examId",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.HOD),
  examController.publishResults
);

export default router;
