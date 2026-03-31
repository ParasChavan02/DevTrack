import express from "express";
import { protect } from "../../middlewares/auth.middleware.js";
import {
  getDailyFocus,
  getMonthlyFocus,
  getWeeklyFocus,
} from "./analytics.controller.js";

const router = express.Router();

router.use(protect);
router.get("/focus/daily", getDailyFocus);
router.get("/focus/weekly", getWeeklyFocus);
router.get("/focus/monthly", getMonthlyFocus);

export default router;
