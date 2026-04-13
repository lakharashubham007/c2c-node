const express = require("express");
const router = express.Router();

const { analyticsController } = require("../../../controllers");
const { Authentication, Authorization } = require("../../../middleware");

/* ================= ANALYTICS ROUTES ================= */

// 🔴 LIVE USERS
router.get(
  "/realtime-users",
  Authentication,
  Authorization,
  analyticsController.getRealtimeUsers
);

// 📊 TODAY OVERVIEW
router.get(
  "/today-overview",
  Authentication,
  Authorization,
  analyticsController.getTodayOverview
);

// 📄 TOP PAGES
router.get(
  "/top-pages",
  Authentication,
  Authorization,
  analyticsController.getTopPages
);

// 🚦 TRAFFIC SOURCES
router.get(
  "/traffic-sources",
  Authentication,
  Authorization,
  analyticsController.getTrafficSources
);

// 📱 DEVICE STATS
router.get(
  "/device-stats",
  Authentication,
  Authorization,
  analyticsController.getDeviceStats
);

module.exports = router;
