import { Router } from "express";
import * as studentController from "../controllers/student.controller";
import { authenticate, authorize } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { createStudentSchema, updateStudentSchema } from "../validators/student.validator";
import { ROLES } from "../config/constants";

const router = Router();

router.get("/", authenticate, studentController.getAllStudents);
router.get("/:id", authenticate, studentController.getStudentById);
router.get("/department/:departmentId", authenticate, studentController.getStudentsByDepartment);
router.post(
  "/",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL, ROLES.HOD),
  validate(createStudentSchema),
  studentController.createStudent
);
router.put(
  "/:id",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL, ROLES.HOD),
  validate(updateStudentSchema),
  studentController.updateStudent
);
router.delete(
  "/:id",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN),
  studentController.deleteStudent
);

export default router;
