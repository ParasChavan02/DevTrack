import mongoose from "mongoose";
import { FocusSession } from "../focus/focus.model.js";
import { Task } from "../tasks/task.model.js";

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const ensureUserId = (userId) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw createError("Invalid user id", 400);
  }

  return new mongoose.Types.ObjectId(userId);
};

const startOfDay = (date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

const addDays = (date, days) => {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + days);
  return nextDate;
};

const startOfMonth = (date) => new Date(date.getFullYear(), date.getMonth(), 1);

const addMonths = (date, months) =>
  new Date(date.getFullYear(), date.getMonth() + months, 1);

const getWeekStart = (date) => {
  const current = startOfDay(date);
  const day = current.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  return addDays(current, diff);
};

const getISOWeekParts = (date) => {
  const target = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNumber = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - dayNumber);
  const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
  const week = Math.ceil((((target - yearStart) / 86400000) + 1) / 7);

  return {
    isoWeekYear: target.getUTCFullYear(),
    isoWeek: week,
  };
};

const calculateProductivityScore = ({
  focusMinutes,
  consistencyDays,
  completionRate,
}) => {
  const focusScore = Math.min((focusMinutes / 1800) * 40, 40);
  const consistencyScore = Math.min((consistencyDays / 14) * 30, 30);
  const completionScore = Math.min(completionRate * 30, 30);

  return Math.round(focusScore + consistencyScore + completionScore);
};

const getProductivitySummary = async (userObjectId) => {
  const now = new Date();
  const focusWindowStart = addDays(startOfDay(now), -29);
  const taskStats = await Task.aggregate([
    { $match: { user: userObjectId } },
    {
      $group: {
        _id: null,
        totalTasks: { $sum: 1 },
        completedTasks: {
          $sum: {
            $cond: [{ $eq: ["$status", "completed"] }, 1, 0],
          },
        },
      },
    },
  ]);

  const focusStats = await FocusSession.aggregate([
    {
      $match: {
        user: userObjectId,
        isActive: false,
        endTime: { $ne: null },
        startTime: { $gte: focusWindowStart },
      },
    },
    {
      $group: {
        _id: null,
        totalFocusMinutes: { $sum: "$duration" },
        sessionCount: { $sum: 1 },
        activeDays: {
          $addToSet: {
            $dateToString: { format: "%Y-%m-%d", date: "$startTime" },
          },
        },
      },
    },
    {
      $project: {
        _id: 0,
        totalFocusMinutes: 1,
        sessionCount: 1,
        activeDaysCount: { $size: "$activeDays" },
      },
    },
  ]);

  const totals = taskStats[0] || { totalTasks: 0, completedTasks: 0 };
  const focus = focusStats[0] || {
    totalFocusMinutes: 0,
    sessionCount: 0,
    activeDaysCount: 0,
  };
  const completionRate =
    totals.totalTasks === 0 ? 0 : totals.completedTasks / totals.totalTasks;

  return {
    totalTasks: totals.totalTasks,
    completedTasks: totals.completedTasks,
    completionRate: Number((completionRate * 100).toFixed(1)),
    totalFocusMinutes: focus.totalFocusMinutes,
    sessionCount: focus.sessionCount,
    consistencyDays: focus.activeDaysCount,
    productivityScore: calculateProductivityScore({
      focusMinutes: focus.totalFocusMinutes,
      consistencyDays: focus.activeDaysCount,
      completionRate,
    }),
  };
};

export const getDailyFocusAnalytics = async (userId) => {
  const userObjectId = ensureUserId(userId);
  const today = startOfDay(new Date());
  const rangeStart = addDays(today, -6);

  const breakdown = await FocusSession.aggregate([
    {
      $match: {
        user: userObjectId,
        isActive: false,
        endTime: { $ne: null },
        startTime: { $gte: rangeStart },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: { format: "%Y-%m-%d", date: "$startTime" },
        },
        totalMinutes: { $sum: "$duration" },
        sessions: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const map = new Map(breakdown.map((item) => [item._id, item]));
  const normalized = Array.from({ length: 7 }, (_, index) => {
    const date = addDays(rangeStart, index);
    const key = date.toISOString().slice(0, 10);
    const item = map.get(key);

    return {
      label: key,
      totalMinutes: item?.totalMinutes || 0,
      sessions: item?.sessions || 0,
    };
  });

  return {
    range: "last_7_days",
    breakdown: normalized,
    summary: await getProductivitySummary(userObjectId),
  };
};

export const getWeeklyFocusAnalytics = async (userId) => {
  const userObjectId = ensureUserId(userId);
  const thisWeekStart = getWeekStart(new Date());
  const rangeStart = addDays(thisWeekStart, -7 * 7);

  const breakdown = await FocusSession.aggregate([
    {
      $match: {
        user: userObjectId,
        isActive: false,
        endTime: { $ne: null },
        startTime: { $gte: rangeStart },
      },
    },
    {
      $group: {
        _id: {
          isoWeekYear: { $isoWeekYear: "$startTime" },
          isoWeek: { $isoWeek: "$startTime" },
        },
        totalMinutes: { $sum: "$duration" },
        sessions: { $sum: 1 },
      },
    },
    {
      $sort: {
        "_id.isoWeekYear": 1,
        "_id.isoWeek": 1,
      },
    },
  ]);

  const map = new Map(
    breakdown.map((item) => [
      `${item._id.isoWeekYear}-${item._id.isoWeek}`,
      item,
    ])
  );

  const normalized = Array.from({ length: 8 }, (_, index) => {
    const weekStart = addDays(rangeStart, index * 7);
    const { isoWeekYear, isoWeek } = getISOWeekParts(weekStart);
    const isoWeekKey = `${isoWeekYear}-${isoWeek}`;

    const item = map.get(isoWeekKey);

    return {
      label: `${isoWeekYear}-W${String(isoWeek).padStart(2, "0")}`,
      totalMinutes: item?.totalMinutes || 0,
      sessions: item?.sessions || 0,
    };
  });

  return {
    range: "last_8_weeks",
    breakdown: normalized,
    summary: await getProductivitySummary(userObjectId),
  };
};

export const getMonthlyFocusAnalytics = async (userId) => {
  const userObjectId = ensureUserId(userId);
  const currentMonthStart = startOfMonth(new Date());
  const rangeStart = addMonths(currentMonthStart, -5);

  const breakdown = await FocusSession.aggregate([
    {
      $match: {
        user: userObjectId,
        isActive: false,
        endTime: { $ne: null },
        startTime: { $gte: rangeStart },
      },
    },
    {
      $group: {
        _id: {
          year: { $year: "$startTime" },
          month: { $month: "$startTime" },
        },
        totalMinutes: { $sum: "$duration" },
        sessions: { $sum: 1 },
      },
    },
    {
      $sort: {
        "_id.year": 1,
        "_id.month": 1,
      },
    },
  ]);

  const map = new Map(
    breakdown.map((item) => [`${item._id.year}-${item._id.month}`, item])
  );

  const normalized = Array.from({ length: 6 }, (_, index) => {
    const monthDate = addMonths(rangeStart, index);
    const key = `${monthDate.getFullYear()}-${monthDate.getMonth() + 1}`;
    const item = map.get(key);

    return {
      label: monthDate.toLocaleString("en-US", {
        month: "short",
        year: "numeric",
      }),
      totalMinutes: item?.totalMinutes || 0,
      sessions: item?.sessions || 0,
    };
  });

  return {
    range: "last_6_months",
    breakdown: normalized,
    summary: await getProductivitySummary(userObjectId),
  };
};
