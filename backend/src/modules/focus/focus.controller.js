import {
  startSession,
  endSession,
  getSessions,
} from "./focus.service.js";

export const start = async (req, res, next) => {
  try {
    const session = await startSession(
      req.user._id,
      req.body.taskId
    );
    res.status(201).json({ success: true, data: session });
  } catch (err) {
    next(err);
  }
};

export const end = async (req, res, next) => {
  try {
    const session = await endSession(req.user._id);
    res.json({ success: true, data: session });
  } catch (err) {
    next(err);
  }
};

export const list = async (req, res, next) => {
  try {
    const sessions = await getSessions(req.user._id);
    res.json({ success: true, data: sessions });
  } catch (err) {
    next(err);
  }
};
