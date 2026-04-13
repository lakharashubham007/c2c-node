const httpStatus = require("http-status");
const catchAsync = require("../utils/catchAsync");
const { analyticsService } = require("../services");

/* ================= REALTIME USERS ================= */
const getRealtimeUsers = catchAsync(async (req, res) => {
  const data = await analyticsService.getRealtimeUsers();

  res.status(httpStatus.OK).json({
    success: true,
    data,
  });
});

/* ================= TODAY OVERVIEW ================= */
const getTodayOverview = catchAsync(async (req, res) => {
  const data = await analyticsService.getTodayOverview();

  res.status(httpStatus.OK).json({
    success: true,
    data,
  });
});

/* ================= TOP PAGES ================= */
const getTopPages = catchAsync(async (req, res) => {
    const { limit = 10, range = "7daysAgo" } = req.query;
  
    const data = await analyticsService.getTopPages(
      Number(limit),
      range
    );
  
    res.status(httpStatus.OK).json({
      success: true,
      data,
    });
  });
  
  

/* ================= TRAFFIC SOURCES ================= */
const getTrafficSources = catchAsync(async (req, res) => {
  const data = await analyticsService.getTrafficSources();

  res.status(httpStatus.OK).json({
    success: true,
    data,
  });
});

/* ================= DEVICE STATS ================= */
const getDeviceStats = catchAsync(async (req, res) => {
  const data = await analyticsService.getDeviceStats();

  res.status(httpStatus.OK).json({
    success: true,
    data,
  });
});

module.exports = {
  getRealtimeUsers,
  getTodayOverview,
  getTopPages,
  getTrafficSources,
  getDeviceStats,
};
