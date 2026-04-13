const { BetaAnalyticsDataClient } = require("@google-analytics/data");
const path = require("path");

/* ================= GA CLIENT ================= */

const analyticsClient = new BetaAnalyticsDataClient({
  keyFilename: path.join(
    process.cwd(),
    process.env.GA_KEY_FILE
  ),
});

const PROPERTY_ID = process.env.GA_PROPERTY_ID;

/* ======================================================
   REALTIME USERS (LIVE USERS ON SITE)
   ====================================================== */
const getRealtimeUsers = async () => {
  const [response] = await analyticsClient.runRealtimeReport({
    property: `properties/${PROPERTY_ID}`,
    metrics: [{ name: "activeUsers" }],
  });

  const activeUsers =
    response.rows?.[0]?.metricValues?.[0]?.value || 0;

  return {
    activeUsers: Number(activeUsers),
  };
};

/* ======================================================
   TODAY OVERVIEW (USERS, SESSIONS, PAGEVIEWS)
   ====================================================== */
   const getTodayOverview = async () => {
    const [response] = await analyticsClient.runReport({
      property: `properties/${PROPERTY_ID}`,
      dateRanges: [
        {
          startDate: "today",
          endDate: "today",
        },
      ],
      metrics: [
        { name: "totalUsers" },
        { name: "sessions" },
        { name: "screenPageViews" },
        { name: "userEngagementDuration" }, // ✅ CORRECT
      ],
    });
  
    const row = response.rows?.[0]?.metricValues || [];
  
    const users = Number(row[0]?.value || 0);
    const sessions = Number(row[1]?.value || 0);
    const pageViews = Number(row[2]?.value || 0);
    const engagementSeconds = Number(row[3]?.value || 0);
  
    // ✅ Calculate average engagement time per session
    const avgTimeSeconds =
      sessions > 0 ? Math.round(engagementSeconds / sessions) : 0;
  
    return {
      users,
      sessions,
      pageViews,
      avgTimeSeconds,
    };
  };
  

/* ======================================================
   TOP PAGES (MOST VIEWED)
   ====================================================== */
   const getTopPages = async (limit = 10, range = "7daysAgo") => {
    let startDate = "7daysAgo";
  
    // ✅ FIX RANGE
    if (range === "today") {
      startDate = "today";
    } else if (range === "30daysAgo") {
      startDate = "30daysAgo";
    }
  
    const [response] = await analyticsClient.runReport({
      property: `properties/${PROPERTY_ID}`,
      dateRanges: [
        {
          startDate,
          endDate: "today",
        },
      ],
      dimensions: [
        { name: "pagePath" },
        { name: "pageTitle" },
      ],
      metrics: [{ name: "screenPageViews" }],
      orderBys: [
        {
          metric: { metricName: "screenPageViews" },
          desc: true,
        },
      ],
      limit,
    });
  
    return (
      response.rows?.map((row) => ({
        pagePath: row.dimensionValues[0].value,
        title: row.dimensionValues[1].value,
        views: Number(row.metricValues[0].value),
      })) || []
    );
  };
  
  
/* ======================================================
   TRAFFIC SOURCES (ORGANIC, DIRECT, REFERRAL, SOCIAL)
   ====================================================== */
const getTrafficSources = async () => {
  const [response] = await analyticsClient.runReport({
    property: `properties/${PROPERTY_ID}`,
    dateRanges: [
      {
        startDate: "7daysAgo",
        endDate: "today",
      },
    ],
    dimensions: [{ name: "sessionDefaultChannelGroup" }],
    metrics: [{ name: "sessions" }],
  });

  return (
    response.rows?.map((row) => ({
      source: row.dimensionValues[0].value,
      sessions: Number(row.metricValues[0].value),
    })) || []
  );
};

/* ======================================================
   DEVICE STATS (MOBILE / DESKTOP / TABLET)
   ====================================================== */
const getDeviceStats = async () => {
  const [response] = await analyticsClient.runReport({
    property: `properties/${PROPERTY_ID}`,
    dateRanges: [
      {
        startDate: "7daysAgo",
        endDate: "today",
      },
    ],
    dimensions: [{ name: "deviceCategory" }],
    metrics: [{ name: "sessions" }],
  });

  return (
    response.rows?.map((row) => ({
      device: row.dimensionValues[0].value,
      sessions: Number(row.metricValues[0].value),
    })) || []
  );
};

/* ================= EXPORT ================= */

module.exports = {
  getRealtimeUsers,
  getTodayOverview,
  getTopPages,
  getTrafficSources,
  getDeviceStats,
};
