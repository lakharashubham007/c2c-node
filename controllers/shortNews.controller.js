const httpStatus = require("http-status");
const catchAsync = require("../utils/catchAsync");
const { shortNewsService } = require("../services");
const ApiError = require("../utils/ApiError");
const { deleteVideoFile } = require("../utils/fileHelper");

/* ================= CREATE SHORT NEWS ================= */

const createShortNews = catchAsync(async (req, res) => {
  let payload = { ...req.body };

  try {
    /* ---------- VIDEO FILE ---------- */
    if (req.files?.video_file) {
      const videoFile = req.files.video_file[0];

      payload.video_url = videoFile.filename;
      payload.videoType = "file";
      payload.size = (videoFile.size / (1024 * 1024)).toFixed(2);

      // ✅ THUMBNAIL MUST COME FROM FRONTEND
      if (!req.files?.thumbnail) {
        throw new ApiError(
          httpStatus.BAD_REQUEST,
          "Thumbnail image is required for video upload."
        );
      }

      payload.thumbnail = req.files.thumbnail[0].filename;
    }

    /* ---------- VIDEO URL (YOUTUBE) ---------- */
    else if (payload.video_url) {
      payload.videoType = "url";
      payload.size = null;

      // 🎯 AUTO YOUTUBE THUMBNAIL
      if (payload.video_url.includes("youtube")) {
        const match = payload.video_url.match(
          /(?:v=|\/)([0-9A-Za-z_-]{11})/
        );
        if (match) {
          payload.thumbnail = `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg`;
        }
      }
    }

    else {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "Video file or video URL is required."
      );
    }

    /* ---------- ALWAYS PUBLISH ---------- */
    if (payload.alwaysPublish === true || payload.alwaysPublish === "true") {
      payload.expiryDate = null;
      payload.alwaysPublish = true;
    }

    payload.createdBy = req.user.sub;

    const shortNews = await shortNewsService.createShortNews(payload);

    res.status(httpStatus.CREATED).json({
      message: "Short news created successfully.",
      shortNews,
      success: true,
    });
  } catch (error) {
    if (req.files?.video_file) {
      deleteVideoFile(req.files.video_file[0].filename);
    }
    throw error;
  }
});

/* ================= GET ALL SHORT NEWS ================= */

const getShortNews = catchAsync(async (req, res) => {
  const { page, limit, sortBy, sortDirection, search } = req.query;

  const options = { page, limit, sortBy, sortDirection, search };
  const result = await shortNewsService.queryShortNews(options);

  res.status(httpStatus.OK).json({
    message: "Short news fetched successfully.",
    ...result,
    success: true,
  });
});

/* ================= GET BY ID ================= */

const getShortNewsById = catchAsync(async (req, res) => {
  const shortNews = await shortNewsService.getShortNewsById(req.params.id);

  if (!shortNews) {
    throw new ApiError(httpStatus.NOT_FOUND, "Short news not found.");
  }

  res.status(httpStatus.OK).json({
    message: "Short news fetched successfully.",
    shortNews,
    success: true,
  });
});

/* ================= UPDATE SHORT NEWS ================= */

const updateShortNews = catchAsync(async (req, res) => {
  let payload = { ...req.body };

  try {
    /* ---------- VIDEO UPDATE ---------- */
    if (req.files?.video_file) {
      const videoFile = req.files.video_file[0];

      payload.video_url = videoFile.filename;
      payload.videoType = "file";
      payload.size = (videoFile.size / (1024 * 1024)).toFixed(2);
    }

    /* ---------- THUMBNAIL UPDATE ---------- */
    if (req.files?.thumbnail) {
      payload.thumbnail = req.files.thumbnail[0].filename;
    }

    /* ---------- YOUTUBE URL ---------- */
    if (payload.video_url && payload.video_url.includes("youtube")) {
      const match = payload.video_url.match(
        /(?:v=|\/)([0-9A-Za-z_-]{11})/
      );
      if (match) {
        payload.thumbnail = `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg`;
      }
    }

    /* ---------- ALWAYS PUBLISH ---------- */
    if (payload.alwaysPublish === true || payload.alwaysPublish === "true") {
      payload.expiryDate = null;
      payload.alwaysPublish = true;
    }

    payload.updatedBy = req.user.sub;

    const updatedShortNews =
      await shortNewsService.updateShortNewsById(
        req.params.id,
        payload
      );

    res.status(httpStatus.OK).json({
      message: "Short news updated successfully.",
      shortNews: updatedShortNews,
      success: true,
    });
  } catch (error) {
    if (req.files?.video_file) {
      deleteVideoFile(req.files.video_file[0].filename);
    }
    throw error;
  }
});

/* ================= DELETE SHORT NEWS ================= */

const deleteShortNews = catchAsync(async (req, res) => {
  await shortNewsService.deleteShortNewsById(req.params.id);

  res.status(httpStatus.OK).json({
    message: "Short news deleted successfully.",
    success: true,
  });
});

/* ================= TOGGLE STATUS ================= */

const toggleShortNewsStatus = catchAsync(async (req, res) => {
  const shortNews = await shortNewsService.toggleShortNewsStatus(
    req.params.id
  );

  res.status(httpStatus.OK).json({
    message: `Short news has been ${
      shortNews.status ? "activated" : "deactivated"
    }.`,
    shortNews,
    success: true,
  });
});

/* ================= PUBLIC SHORT NEWS ================= */

const loadPublishedShortNews = catchAsync(async (req, res) => {
  console.log("apiCall");
  
  const result = await shortNewsService.getPublishedShortNews();
console.log(result);

  res.status(httpStatus.OK).json({
    success: true,
    shortNews: result,
  });
});

/* ================= EXPORT ================= */

module.exports = {
  createShortNews,
  getShortNews,
  getShortNewsById,
  updateShortNews,
  deleteShortNews,
  toggleShortNewsStatus,
  loadPublishedShortNews,
};
