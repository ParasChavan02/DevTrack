import express from "express";
import { protect } from "../../middlewares/auth.middleware.js";
import {
  createTaskHandler,
  deleteTaskHandler,
  listTasks,
  updateTaskHandler,
} from "./task.controller.js";

const router = express.Router();

router.use(protect);
router.get("/", listTasks);
router.post("/", createTaskHandler);
router.patch("/:id", updateTaskHandler);
router.delete("/:id", deleteTaskHandler);

export default router;
