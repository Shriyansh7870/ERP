import { Router } from "express";
import * as feeController from "../controllers/fee.controller";
import { authenticate, authorize } from "../middleware/auth";
import { ROLES } from "../config/constants";

const router = Router();

// Fee Structure
router.get("/structures", authenticate, feeController.getAllFeeStructures);
router.post(
  "/structures",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.ACCOUNTANT),
  feeController.createFeeStructure
);
router.put(
  "/structures/:id",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.ACCOUNTANT),
  feeController.updateFeeStructure
);

// Payments
router.get("/payments", authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.ACCOUNTANT), feeController.getAllPayments);
router.get("/payments/student/:studentId", authenticate, feeController.getStudentPayments);
router.post(
  "/payments",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.ACCOUNTANT),
  feeController.createPayment
);
router.get("/summary", authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.ACCOUNTANT), feeController.getFeeSummary);

export default router;
