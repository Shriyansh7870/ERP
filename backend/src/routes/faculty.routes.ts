import { Router } from "express";
import * as facultyController from "../controllers/faculty.controller";
import { authenticate, authorize } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { createFacultySchema, updateFacultySchema } from "../validators/faculty.validator";
import { ROLES } from "../config/constants";

const router = Router();

router.get("/", authenticate, facultyController.getAllFaculty);
router.get("/:id", authenticate, facultyController.getFacultyById);
router.get("/department/:departmentId", authenticate, facultyController.getFacultyByDepartment);
router.post(
  "/",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL),
  validate(createFacultySchema),
  facultyController.createFaculty
);
router.put(
  "/:id",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL),
  validate(updateFacultySchema),
  facultyController.updateFaculty
);
router.delete(
  "/:id",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN),
  facultyController.deleteFaculty
);

export default router;
