const httpStatus = require("http-status");
const { VideoNews } = require("../models");
const ApiError = require("../utils/ApiError");
const { deleteVideoFile, deleteFile } = require("../utils/fileHelper");

/* ================= CREATE ================= */

const createVideoNews = async (videoNewsBody) => {
  return VideoNews.create(videoNewsBody);
};

/* ================= LIST (PAGINATION + SEARCH) ================= */
const queryVideoNews = async (options) => {
  const page = parseInt(options.page, 10) || 1;
  const limit = parseInt(options.limit, 10) || 10;
  const sortBy = options.sortBy || "createdAt";
  const sortDirection = options.sortDirection || "desc";
  const search = options.search || "";

  const skip = (page - 1) * limit;

  /* ================= MATCH ================= */
  const match = {};
  if (search) {
    match.$or = [{ title: { $regex: search, $options: "i" } }];
  }

  /* ================= SORT ================= */
  const sort = {};
  sort[sortBy] = sortDirection === "desc" ? -1 : 1;

  /* ================= PIPELINE ================= */
  const pipeline = [
    { $match: match },

    /* 🔹 CATEGORY POPULATE */
    {
      $lookup: {
        from: "categories",          // ⚠️ collection name (plural)
        localField: "categoryId",
        foreignField: "_id",
        as: "categoryId",
      },
    },
    {
      $unwind: {
        path: "$categoryId",
        preserveNullAndEmptyArrays: true,
      },
    },

    /* 🔹 REPORTER / AUTHOR POPULATE */
    {
      $lookup: {
        from: "admins",              // ⚠️ Admins collection
        localField: "reporterId",
        foreignField: "_id",
        as: "reporterId",
      },
    },
    {
      $unwind: {
        path: "$reporterId",
        preserveNullAndEmptyArrays: true,
      },
    },

    { $sort: sort },
    { $skip: skip },
    { $limit: limit },
  ];

  const results = await VideoNews.aggregate(pipeline);
  const totalResults = await VideoNews.countDocuments(match);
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

const getVideoNewsById = async (id) => {
  return VideoNews.findById(id);
};

/* ================= UPDATE ================= */

const updateVideoNewsById = async (videoNewsId, updateBody) => {
  const videoNews = await getVideoNewsById(videoNewsId);

  if (!videoNews) {
    throw new ApiError(httpStatus.NOT_FOUND, "Video news not found");
  }

  /* ================= VIDEO FILE HANDLING ================= */

  // CASE 1: New video FILE uploaded → delete old file
  if (
    updateBody.videoType === "file" &&
    updateBody.video_url &&
    videoNews.videoType === "file" &&
    videoNews.video_url &&
    updateBody.video_url !== videoNews.video_url
  ) {
    // delete old video file
    deleteVideoFile(videoNews.video_url);
  }

  // CASE 2: Changed from FILE → URL
  if (
    updateBody.videoType === "url" &&
    videoNews.videoType === "file" &&
    videoNews.video_url
  ) {
    deleteVideoFile(videoNews.video_url);
  }

  /* ================= THUMBNAIL HANDLING ================= */

  // New thumbnail uploaded → delete old thumbnail
  if (
    updateBody.thumbnail &&
    videoNews.thumbnail &&
    updateBody.thumbnail !== videoNews.thumbnail
  ) {
    deleteFile(videoNews.thumbnail);
  }

  /* ================= APPLY UPDATE ================= */

  Object.assign(videoNews, updateBody);
  await videoNews.save();

  return videoNews;
};


/* ================= DELETE ================= */

const deleteVideoNewsById = async (videoNewsId) => {
  const videoNews = await getVideoNewsById(videoNewsId);

  if (!videoNews) {
    throw new ApiError(httpStatus.NOT_FOUND, "Video news not found");
  }

  /* ---------- DELETE UPLOADED VIDEO FILE ---------- */
  if (
    videoNews.video_url &&
    !videoNews.video_url.includes("http")
  ) {
    deleteVideoFile(videoNews.video_url);
  }

  await videoNews.deleteOne();
  return videoNews;
};

/* ================= TOGGLE STATUS ================= */

const toggleVideoNewsStatus = async (videoNewsId) => {
  const videoNews = await getVideoNewsById(videoNewsId);

  if (!videoNews) {
    throw new ApiError(httpStatus.NOT_FOUND, "Video news not found");
  }

  videoNews.isPublished = !videoNews.isPublished;

  if (videoNews.isPublished) {
    videoNews.publishedAt = new Date();
  } else {
    videoNews.publishedAt = null;
  }

  await videoNews.save();
  return videoNews;
};

const getPublishedVideoNews = async () => {
  const now = new Date();

  return VideoNews.aggregate([
    {
      $match: {
        isPublished: true,
        publishedAt: { $lte: now },   // ✅ publish date protection
      },
    },

    /* 🔹 POPULATE CATEGORY */
    {
      $lookup: {
        from: "categories",
        localField: "categoryId",
        foreignField: "_id",
        as: "categoryId",
      },
    },
    {
      $unwind: {
        path: "$categoryId",
        preserveNullAndEmptyArrays: true,
      },
    },

    /* 🔹 POPULATE REPORTER */
    {
      $lookup: {
        from: "admins",
        localField: "reporterId",
        foreignField: "_id",
        as: "reporterId",
      },
    },
    {
      $unwind: {
        path: "$reporterId",
        preserveNullAndEmptyArrays: true,
      },
    },

    /* 🔹 SORT LATEST FIRST */
    {
      $sort: { publishedAt: -1 },
    },
  ]);
};


/* ================= PUBLIC VIDEO NEWS BY SLUG ================= */

const getPublicVideoNewsBySlug = async (slug) => {
  const now = new Date();

  const videoNews = await VideoNews.findOne({
    slug,
    isPublished: true,
    publishedAt: { $lte: now },
  })
    .populate("reporterId", "firstName lastName")
    .populate("categoryId", "categoryName")
    .populate("subCategoryId", "subCategoryName");

  if (!videoNews) return null;

  /* ================= RELATED VIDEOS (SAME CATEGORY) ================= */

  const relatedVideo = await VideoNews.find({
    _id: { $ne: videoNews._id },
    categoryId: videoNews.categoryId,
    isPublished: true,
    publishedAt: { $lte: now },
  })
    .sort({ publishedAt: -1 })
    .limit(8)
    .populate("reporterId", "firstName lastName")
    .populate("categoryId", "categoryName slug");

  /* ================= LATEST VIDEOS (OTHER CATEGORY) ================= */

  const latestVideo = await VideoNews.find({
    _id: { $ne: videoNews._id },
    categoryId: { $ne: videoNews.categoryId },
    isPublished: true,
    publishedAt: { $lte: now },
  })
    .sort({ publishedAt: -1 })
    .populate("reporterId", "firstName lastName")
    .populate("categoryId", "categoryName slug");

  /* ================= VIEW COUNT ================= */

  videoNews.views = (videoNews.views || 0) + 1;
  await videoNews.save();

  return { videoNews, relatedVideo, latestVideo };
};


/* ================= EXPORT ================= */

module.exports = {
  createVideoNews,
  queryVideoNews,
  getVideoNewsById,
  updateVideoNewsById,
  deleteVideoNewsById,
  toggleVideoNewsStatus,
  getPublishedVideoNews,
  getPublicVideoNewsBySlug,
};
