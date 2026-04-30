import { Router } from "express";
import * as noticeController from "../controllers/notice.controller";
import { authenticate, authorize } from "../middleware/auth";
import { ROLES } from "../config/constants";

const router = Router();

router.get("/", authenticate, noticeController.getAllNotices);
router.get("/:id", authenticate, noticeController.getNoticeById);
router.post(
  "/",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL, ROLES.HOD, ROLES.FACULTY),
  noticeController.createNotice
);
router.put(
  "/:id",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRINCIPAL, ROLES.HOD),
  noticeController.updateNotice
);
router.delete(
  "/:id",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN),
  noticeController.deleteNotice
);

export default router;
