import express from "express";
import { protect } from "../../middlewares/auth.middleware.js";
import { end, list, start } from "./focus.controller.js";

const router = express.Router();

router.use(protect);

router.post("/start", start);
router.post("/end", end);
router.get("/", list);

export default router;
