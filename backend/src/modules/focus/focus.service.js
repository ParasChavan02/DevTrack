import mongoose from "mongoose";
import { Task } from "../tasks/task.model.js";
import { FocusSession } from "./focus.model.js";

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

export const startSession = async (userId, taskId) => {
  const activeSession = await FocusSession.findOne({
    user: userId,
    isActive: true,
  });

  if (activeSession) {
    throw createError("Active focus session already exists", 400);
  }

  if (taskId) {
    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      throw createError("Invalid task id", 400);
    }

    const task = await Task.findOne({ _id: taskId, user: userId });

    if (!task) {
      throw createError("Task not found", 404);
    }
  }

  return FocusSession.create({
    user: userId,
    task: taskId,
    startTime: new Date(),
  });
};

export const endSession = async (userId) => {
  const session = await FocusSession.findOne({
    user: userId,
    isActive: true,
  });

  if (!session) {
    throw createError("No active focus session", 400);
  }

  const endTime = new Date();
  const duration = Math.round((endTime - session.startTime) / 60000);

  session.endTime = endTime;
  session.duration = duration;
  session.isActive = false;

  return session.save();
};

export const getSessions = async (userId) => {
  return FocusSession.find({ user: userId })
    .populate("task", "title status priority")
    .sort({ createdAt: -1 });
};
