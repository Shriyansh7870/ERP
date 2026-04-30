import { Router } from "express";
import * as authController from "../controllers/auth.controller";
import { authenticate, authorize } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { registerSchema, loginSchema, changePasswordSchema } from "../validators/auth.validator";
import { ROLES } from "../config/constants";

const router = Router();

router.post("/register", validate(registerSchema), authController.register);
router.post("/login", validate(loginSchema), authController.login);
router.post("/refresh-token", authController.refreshToken);
router.post("/logout", authenticate, authController.logout);
router.get("/me", authenticate, authController.getMe);
router.put("/change-password", authenticate, validate(changePasswordSchema), authController.changePassword);

// Admin routes
router.get("/users", authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), authController.getAllUsers);
router.post("/users", authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), authController.createUser);
router.put("/users/:id", authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), authController.updateUser);
router.delete("/users/:id", authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), authController.deleteUser);
router.patch("/users/:id/toggle-status", authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), authController.toggleUserStatus);
router.patch("/users/:id/reset-password", authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), authController.resetUserPassword);

export default router;
