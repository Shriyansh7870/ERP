import { Router } from "express";
import * as transportController from "../controllers/transport.controller";
import { authenticate, authorize } from "../middleware/auth";
import { ROLES } from "../config/constants";

const router = Router();

// Routes
router.get("/routes", authenticate, transportController.getAllRoutes);
router.get("/routes/:id", authenticate, transportController.getRouteById);
router.post(
  "/routes",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.TRANSPORT_MANAGER),
  transportController.createRoute
);
router.put(
  "/routes/:id",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.TRANSPORT_MANAGER),
  transportController.updateRoute
);
router.delete(
  "/routes/:id",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN),
  transportController.deleteRoute
);

// Allocations
router.get("/allocations", authenticate, transportController.getAllocations);
router.post(
  "/allocations",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.TRANSPORT_MANAGER),
  transportController.allocateStudent
);
router.delete(
  "/allocations/:id",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.TRANSPORT_MANAGER),
  transportController.deleteAllocation
);

export default router;
