import { Router } from "express";
import * as agencyController from "../controllers/agency.controller";
import { authenticate, authorize } from "../middleware/auth";
import { ROLES } from "../config/constants";

const router = Router();

router.use(authenticate);

router.get(
  "/",
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL, ROLES.HOD),
  agencyController.getAllAgencies
);

router.get(
  "/stats",
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL),
  agencyController.getAgencyStats
);

router.post(
  "/",
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL),
  agencyController.createAgency
);

router.get(
  "/:id",
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL, ROLES.HOD),
  agencyController.getAgencyById
);

router.get(
  "/:id/admissions",
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL, ROLES.HOD),
  agencyController.getAgencyAdmissions
);

router.put(
  "/:id",
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL),
  agencyController.updateAgency
);

router.delete(
  "/:id",
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN),
  agencyController.deleteAgency
);

export default router;
