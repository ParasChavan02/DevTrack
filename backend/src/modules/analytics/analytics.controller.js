import {
  getDailyFocusAnalytics,
  getMonthlyFocusAnalytics,
  getWeeklyFocusAnalytics,
} from "./analytics.service.js";

export const getDailyFocus = async (req, res, next) => {
  try {
    const data = await getDailyFocusAnalytics(req.user._id);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return next(error);
  }
};

export const getWeeklyFocus = async (req, res, next) => {
  try {
    const data = await getWeeklyFocusAnalytics(req.user._id);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return next(error);
  }
};

export const getMonthlyFocus = async (req, res, next) => {
  try {
    const data = await getMonthlyFocusAnalytics(req.user._id);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return next(error);
  }
};
