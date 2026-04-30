import { Router } from "express";
import * as eventController from "../controllers/event.controller";
import { authenticate, authorize } from "../middleware/auth";
import { ROLES } from "../config/constants";

const router = Router();

router.get("/", authenticate, eventController.getAllEvents);
router.get("/:id", authenticate, eventController.getEventById);

router.post(
  "/",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL, ROLES.HOD, ROLES.FACULTY),
  eventController.createEvent
);

router.put(
  "/:id",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL, ROLES.HOD, ROLES.FACULTY),
  eventController.updateEvent
);

router.delete(
  "/:id",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL),
  eventController.deleteEvent
);

router.post("/:id/register", authenticate, eventController.registerForEvent);
router.delete("/:id/register", authenticate, eventController.unregisterFromEvent);

export default router;
