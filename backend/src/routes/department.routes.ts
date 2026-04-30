import { Router } from "express";
import * as departmentController from "../controllers/department.controller";
import { authenticate, authorize } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { createDepartmentSchema, updateDepartmentSchema } from "../validators/department.validator";
import { ROLES } from "../config/constants";

const router = Router();

router.get("/active", authenticate, departmentController.getActiveDepartments);
router.get("/", authenticate, departmentController.getAllDepartments);
router.get("/:id", authenticate, departmentController.getDepartmentById);
router.post(
  "/",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL),
  validate(createDepartmentSchema),
  departmentController.createDepartment
);
router.put(
  "/:id",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL),
  validate(updateDepartmentSchema),
  departmentController.updateDepartment
);
router.delete(
  "/:id",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN),
  departmentController.deleteDepartment
);

export default router;
