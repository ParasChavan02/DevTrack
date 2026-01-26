import {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
} from "./task.service.js";

export const create = async (req, res, next) => {
  try {
    const task = await createTask(req.user._id, req.body);
    res.status(201).json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
};

export const list = async (req, res, next) => {
  try {
    const tasks = await getTasks(req.user._id);
    res.json({ success: true, data: tasks });
  } catch (err) {
    next(err);
  }
};

export const update = async (req, res, next) => {
  try {
    const task = await updateTask(
      req.user._id,
      req.params.id,
      req.body
    );
    res.json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
};

export const remove = async (req, res, next) => {
  try {
    await deleteTask(req.user._id, req.params.id);
    res.json({ success: true, message: "Task deleted" });
  } catch (err) {
    next(err);
  }
};
