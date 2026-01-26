import { FocusSession } from "./focus.model.js";

export const startSession = async (userId, taskId) => {
  const activeSession = await FocusSession.findOne({
    user: userId,
    isActive: true,
  });

  if (activeSession) {
    const err = new Error("Active focus session already exists");
    err.statusCode = 400;
    throw err;
  }

  return await FocusSession.create({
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
    const err = new Error("No active focus session");
    err.statusCode = 400;
    throw err;
  }

  const endTime = new Date();
  const duration =
    Math.round((endTime - session.startTime) / 60000);

  session.endTime = endTime;
  session.duration = duration;
  session.isActive = false;

  return await session.save();
};

export const getSessions = async (userId) => {
  return await FocusSession.find({ user: userId }).sort({
    createdAt: -1,
  });
};
