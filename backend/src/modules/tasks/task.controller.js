import { createTask, deleteTask, getTasks, updateTask } from "./task.service.js";

export const listTasks = async (req, res, next) => {
  try {
    const tasks = await getTasks(req.user._id);
    return res.status(200).json({ success: true, data: tasks });
  } catch (error) {
    return next(error);
  }
};

export const createTaskHandler = async (req, res, next) => {
  try {
    const task = await createTask(req.user._id, req.body);
    return res.status(201).json({ success: true, data: task });
  } catch (error) {
    return next(error);
  }
};

export const updateTaskHandler = async (req, res, next) => {
  try {
    const task = await updateTask(req.user._id, req.params.id, req.body);
    return res.status(200).json({ success: true, data: task });
  } catch (error) {
    return next(error);
  }
};

export const deleteTaskHandler = async (req, res, next) => {
  try {
    await deleteTask(req.user._id, req.params.id);
    return res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    return next(error);
  }
};
