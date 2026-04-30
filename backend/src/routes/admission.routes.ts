import { Router } from "express";
import * as admissionController from "../controllers/admission.controller";
import { authenticate, authorize } from "../middleware/auth";
import { ROLES } from "../config/constants";

const router = Router();

// Public-ish endpoints (anyone authenticated can apply for admission via direct path)
router.post("/", admissionController.createAdmission);

// All listing/management endpoints require authentication
router.get(
  "/",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL, ROLES.HOD),
  admissionController.getAllAdmissions
);

router.get(
  "/stats",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL),
  admissionController.getAdmissionStats
);

router.get(
  "/funnel",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL, ROLES.HOD),
  admissionController.getAdmissionFunnel
);

router.get(
  "/:id",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL, ROLES.HOD),
  admissionController.getAdmissionById
);

router.put(
  "/:id",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL, ROLES.HOD),
  admissionController.updateAdmission
);

router.patch(
  "/:id/status",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL, ROLES.HOD),
  admissionController.updateAdmissionStatus
);

router.post(
  "/:id/enroll",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL),
  admissionController.convertToStudent
);

router.delete(
  "/:id",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN),
  admissionController.deleteAdmission
);

export default router;
