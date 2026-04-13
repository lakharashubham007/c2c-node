const httpStatus = require("http-status");
const { ShortNews } = require("../models");
const ApiError = require("../utils/ApiError");
const { deleteVideoFile } = require("../utils/fileHelper");

/* ================= CREATE ================= */

const createShortNews = async (shortNewsBody) => {
  return ShortNews.create(shortNewsBody);
};

/* ================= LIST (PAGINATION + SEARCH) ================= */

const queryShortNews = async (options) => {
  const page = parseInt(options.page, 10) || 1;
  const limit = parseInt(options.limit, 10) || 10;
  const sortBy = options.sortBy || "createdAt";
  const sortDirection = options.sortDirection || "desc";
  const search = options.search || "";

  const skip = (page - 1) * limit;

  const match = {};
  if (search) {
    match.$or = [{ title: { $regex: search, $options: "i" } }];
  }

  const sort = {};
  sort[sortBy] = sortDirection === "desc" ? -1 : 1;

  const pipeline = [
    { $match: match },
    { $sort: sort },
    { $skip: skip },
    { $limit: limit },
  ];

  const results = await ShortNews.aggregate(pipeline);
  const totalResults = await ShortNews.countDocuments(match);
  const totalPages = Math.ceil(totalResults / limit);

  return {
    results,
    page,
    limit,
    totalPages,
    totalResults,
  };
};

/* ================= GET BY ID ================= */

const getShortNewsById = async (id) => {
  return ShortNews.findById(id);
};

/* ================= UPDATE ================= */

const updateShortNewsById = async (shortNewsId, updateBody) => {
  const shortNews = await getShortNewsById(shortNewsId);
  if (!shortNews) {
    throw new ApiError(httpStatus.NOT_FOUND, "Short news not found");
  }

  // ✅ If video is being replaced, delete old uploaded file
  if (
    updateBody.video_url &&
    shortNews.video_url &&
    !shortNews.video_url.includes("http") &&
    updateBody.video_url !== shortNews.video_url
  ) {
    deleteVideoFile(shortNews.video_url);
  }

  // ✅ Always publish = true → expiryDate must be null
  if (updateBody.alwaysPublish === true) {
    updateBody.expiryDate = null;
  }

  Object.assign(shortNews, updateBody);
  await shortNews.save();
  return shortNews;
};

/* ================= DELETE ================= */

const deleteShortNewsById = async (shortNewsId) => {
  const shortNews = await getShortNewsById(shortNewsId);
  if (!shortNews) {
    throw new ApiError(httpStatus.NOT_FOUND, "Short news not found");
  }

  // ✅ Delete uploaded video file only (not YouTube/Instagram)
  if (
    shortNews.video_url &&
    !shortNews.video_url.includes("http")
  ) {
    deleteVideoFile(shortNews.video_url);
  }

  await shortNews.deleteOne();
  return shortNews;
};

/* ================= TOGGLE STATUS ================= */

const toggleShortNewsStatus = async (shortNewsId) => {
  const shortNews = await getShortNewsById(shortNewsId);
  if (!shortNews) {
    throw new ApiError(httpStatus.NOT_FOUND, "Short news not found");
  }

  shortNews.status = !shortNews.status;
  await shortNews.save();
  return shortNews;
};

/* ================= PUBLISHED SHORT NEWS (FRONTEND) ================= */

const getPublishedShortNews = async () => {
  const now = new Date();

  return ShortNews.find({
    status: true,

    // ✅ must be published already
    publishDate: { $lte: now },

    // ✅ expiry logic
    $or: [
      // 🟢 always publish (never expires)
      { alwaysPublish: true },

      // 🔵 expires in future
      {
        alwaysPublish: false,
        expiryDate: { $gte: now },
      },
    ],
  })
    .sort({ publishDate: -1 });
};


/* ================= EXPORT ================= */

module.exports = {
  createShortNews,
  queryShortNews,
  getShortNewsById,
  updateShortNewsById,
  deleteShortNewsById,
  toggleShortNewsStatus,
  getPublishedShortNews,
};
