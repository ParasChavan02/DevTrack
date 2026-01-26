import express from "express";
import { protect } from "../../middlewares/auth.middleware.js";
import {
  create,
  list,
  update,
  remove,
} from "./task.controller.js";

const router = express.Router();

router.use(protect);

router.post("/", create);
router.get("/", list);
router.patch("/:id", update);
router.delete("/:id", remove);

export default router;
