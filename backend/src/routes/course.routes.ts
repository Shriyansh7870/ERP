import { Router } from "express";
import * as courseController from "../controllers/course.controller";
import { authenticate, authorize } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { createCourseSchema, updateCourseSchema } from "../validators/course.validator";
import { ROLES } from "../config/constants";

const router = Router();

router.get("/", authenticate, courseController.getAllCourses);
router.get("/:id", authenticate, courseController.getCourseById);
router.get("/department/:departmentId", authenticate, courseController.getCoursesByDepartment);
router.post(
  "/",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL, ROLES.HOD),
  validate(createCourseSchema),
  courseController.createCourse
);
router.put(
  "/:id",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL, ROLES.HOD),
  validate(updateCourseSchema),
  courseController.updateCourse
);
router.delete(
  "/:id",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN),
  courseController.deleteCourse
);

export default router;
