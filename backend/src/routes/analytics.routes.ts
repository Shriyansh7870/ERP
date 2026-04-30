import { Router } from "express";
import { authenticate } from "../middleware/auth";
import { getDashboardAnalytics } from "../controllers/analytics.controller";

const router = Router();

router.get("/dashboard", authenticate, getDashboardAnalytics);

export default router;
