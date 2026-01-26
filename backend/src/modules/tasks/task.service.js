import { Task } from "./task.model.js";

export const createTask = async (userId, data) => {
  return await Task.create({ ...data, user: userId });
};

export const getTasks = async (userId) => {
  return await Task.find({ user: userId }).sort({ createdAt: -1 });
};

export const updateTask = async (userId, taskId, data) => {
  const task = await Task.findOne({ _id: taskId, user: userId });
  if (!task) {
    const err = new Error("Task not found");
    err.statusCode = 404;
    throw err;
  }

  Object.assign(task, data);
  return await task.save();
};

export const deleteTask = async (userId, taskId) => {
  const task = await Task.findOneAndDelete({ _id: taskId, user: userId });
  if (!task) {
    const err = new Error("Task not found");
    err.statusCode = 404;
    throw err;
  }
};
