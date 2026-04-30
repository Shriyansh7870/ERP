import { Router } from "express";
import * as hostelController from "../controllers/hostel.controller";
import { authenticate, authorize } from "../middleware/auth";
import { ROLES } from "../config/constants";

const router = Router();

// Hostels
router.get("/", authenticate, hostelController.getAllHostels);
router.get("/:id", authenticate, hostelController.getHostelById);
router.post(
  "/",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.HOSTEL_WARDEN),
  hostelController.createHostel
);
router.put(
  "/:id",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.HOSTEL_WARDEN),
  hostelController.updateHostel
);
router.delete(
  "/:id",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN),
  hostelController.deleteHostel
);

// Rooms
router.get("/:hostelId/rooms", authenticate, hostelController.getRoomsByHostel);
router.post(
  "/rooms",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.HOSTEL_WARDEN),
  hostelController.createRoom
);
router.put(
  "/rooms/:id",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.HOSTEL_WARDEN),
  hostelController.updateRoom
);
router.delete(
  "/rooms/:id",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN),
  hostelController.deleteRoom
);

export default router;
