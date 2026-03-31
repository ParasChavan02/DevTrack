import mongoose from "mongoose";
import { Task } from "./task.model.js";

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const validateTaskPayload = (payload, isPartial = false) => {
  const allowedPriorities = ["low", "medium", "high"];
  const allowedStatus = ["pending", "completed"];

  if (!isPartial || Object.hasOwn(payload, "title")) {
    if (!payload.title?.trim()) {
      throw createError("Task title is required", 400);
    }
  }

  if (
    Object.hasOwn(payload, "priority") &&
    !allowedPriorities.includes(payload.priority)
  ) {
    throw createError("Priority must be low, medium, or high", 400);
  }

  if (Object.hasOwn(payload, "status") && !allowedStatus.includes(payload.status)) {
    throw createError("Status must be pending or completed", 400);
  }

  if (
    Object.hasOwn(payload, "dueDate") &&
    payload.dueDate &&
    Number.isNaN(new Date(payload.dueDate).getTime())
  ) {
    throw createError("Due date must be a valid date", 400);
  }
};

const ensureValidObjectId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw createError("Invalid task id", 400);
  }
};

export const getTasks = async (userId) =>
  Task.find({ user: userId }).sort({ status: 1, dueDate: 1, createdAt: -1 });

export const createTask = async (userId, payload) => {
  validateTaskPayload(payload);

  return Task.create({
    user: userId,
    title: payload.title.trim(),
    description: payload.description?.trim() || "",
    priority: payload.priority || "medium",
    dueDate: payload.dueDate || null,
  });
};

export const updateTask = async (userId, taskId, payload) => {
  ensureValidObjectId(taskId);
  validateTaskPayload(payload, true);

  const task = await Task.findOne({ _id: taskId, user: userId });

  if (!task) {
    throw createError("Task not found", 404);
  }

  if (Object.hasOwn(payload, "title")) {
    task.title = payload.title.trim();
  }

  if (Object.hasOwn(payload, "description")) {
    task.description = payload.description?.trim() || "";
  }

  if (Object.hasOwn(payload, "priority")) {
    task.priority = payload.priority;
  }

  if (Object.hasOwn(payload, "dueDate")) {
    task.dueDate = payload.dueDate || null;
  }

  if (Object.hasOwn(payload, "status")) {
    task.status = payload.status;
    task.completedAt = payload.status === "completed" ? new Date() : null;
  }

  return task.save();
};

export const deleteTask = async (userId, taskId) => {
  ensureValidObjectId(taskId);

  const task = await Task.findOneAndDelete({ _id: taskId, user: userId });

  if (!task) {
    throw createError("Task not found", 404);
  }
};
