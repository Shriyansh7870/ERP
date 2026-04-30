import { Router } from "express";
import * as inquiryController from "../controllers/inquiry.controller";
import { authenticate, authorize } from "../middleware/auth";
import { ROLES } from "../config/constants";

const router = Router();

router.use(authenticate);

router.get(
  "/",
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL, ROLES.HOD, ROLES.FACULTY),
  inquiryController.getAllInquiries
);

router.get(
  "/stats",
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL),
  inquiryController.getInquiryStats
);

router.post(
  "/",
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL, ROLES.HOD, ROLES.FACULTY),
  inquiryController.createInquiry
);

router.get(
  "/:id",
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL, ROLES.HOD, ROLES.FACULTY),
  inquiryController.getInquiryById
);

router.put(
  "/:id",
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL, ROLES.HOD, ROLES.FACULTY),
  inquiryController.updateInquiry
);

router.post(
  "/:id/follow-up",
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL, ROLES.HOD, ROLES.FACULTY),
  inquiryController.addFollowUp
);

router.patch(
  "/:id/status",
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL, ROLES.HOD, ROLES.FACULTY),
  inquiryController.updateInquiryStatus
);

router.post(
  "/:id/convert",
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL, ROLES.HOD),
  inquiryController.convertToAdmission
);

router.delete(
  "/:id",
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN),
  inquiryController.deleteInquiry
);

export default router;
