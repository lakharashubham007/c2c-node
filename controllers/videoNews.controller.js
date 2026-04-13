const httpStatus = require("http-status");
const catchAsync = require("../utils/catchAsync");
const { videoNewsService } = require("../services");
const ApiError = require("../utils/ApiError");
const { deleteVideoFile } = require("../utils/fileHelper");

/* ================= CREATE VIDEO NEWS ================= */

const createVideoNews = catchAsync(async (req, res) => {
  let payload = { ...req.body };

  try {
    /* ---------- VIDEO FILE (LONG VIDEO UPLOAD) ---------- */
    if (req.files?.video_file) {
      const videoFile = req.files.video_file[0];

      payload.video_url = videoFile.filename;
      payload.videoType = "file";
      payload.size = (videoFile.size / (1024 * 1024)).toFixed(2);

      // ✅ Thumbnail is REQUIRED for uploaded video
      if (!req.files?.thumbnail) {
        throw new ApiError(
          httpStatus.BAD_REQUEST,
          "Thumbnail image is required for uploaded video."
        );
      }

      payload.thumbnail = req.files.thumbnail[0].filename;
    }

    /* ---------- VIDEO URL (YOUTUBE LONG VIDEO) ---------- */
    /* ---------- VIDEO URL (YOUTUBE LONG VIDEO) ---------- */
else if (payload.video_url) {
  payload.videoType = "url";

  // Normalize key (frontend may send videoUrl)
  payload.video_url = payload.video_url || payload.videoUrl;

  // ✅ YouTube thumbnail auto-generation
  if (
    payload.video_url.includes("youtube.com") ||
    payload.video_url.includes("youtu.be")
  ) {
    const match = payload.video_url.match(
      /(?:v=|\/)([0-9A-Za-z_-]{11})/
    );

    if (!match) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "Invalid YouTube URL"
      );
    }

    // ✅ THIS IS THE FIX
    payload.thumbnail = `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg`;
  } else {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Only YouTube URLs are allowed"
    );
  }
}


    else {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "Video file or YouTube video URL is required."
      );
    }

    /* ---------- FLAGS ---------- */
    payload.isBreaking =
      payload.isBreaking === true || payload.isBreaking === "true";

    payload.isTrending =
      payload.isTrending === true || payload.isTrending === "true";


    /* ---------- META ---------- */
    payload.createdBy = req.user.sub;

    const videoNews = await videoNewsService.createVideoNews(payload);

    res.status(httpStatus.CREATED).json({
      message: "Video news created successfully.",
      videoNews,
      success: true,
    });
  } catch (error) {
    // 🧹 Cleanup uploaded video on failure
    if (req.files?.video_file) {
      deleteVideoFile(req.files.video_file[0].filename);
    }
    throw error;
  }
});

/* ================= GET ALL VIDEO NEWS ================= */

const getVideoNews = catchAsync(async (req, res) => {
  const { page, limit, sortBy, sortDirection, search } = req.query;

  const options = {
    page,
    limit,
    sortBy,
    sortDirection,
    search,
  };

  const result = await videoNewsService.queryVideoNews(options);

  res.status(httpStatus.OK).json({
    message: "Video news fetched successfully.",
    ...result,
    success: true,
  });
});

/* ================= GET VIDEO NEWS BY ID ================= */

const getVideoNewsById = catchAsync(async (req, res) => {
  const videoNews = await videoNewsService.getVideoNewsById(req.params.id);

  if (!videoNews) {
    throw new ApiError(httpStatus.NOT_FOUND, "Video news not found.");
  }

  res.status(httpStatus.OK).json({
    message: "Video news fetched successfully.",
    videoNews,
    success: true,
  });
});

/* ================= UPDATE VIDEO NEWS ================= */

const updateVideoNews = catchAsync(async (req, res) => {
  let payload = { ...req.body };

  try {
    /* ---------- VIDEO UPDATE ---------- */
    if (req.files?.video_file) {
      const videoFile = req.files.video_file[0];

      payload.video_url = videoFile.filename;
      payload.size = (videoFile.size / (1024 * 1024)).toFixed(2);
    }

    /* ---------- THUMBNAIL UPDATE ---------- */
    if (req.files?.thumbnail) {
      payload.thumbnail = req.files.thumbnail[0].filename;
    }

    /* ---------- YOUTUBE URL UPDATE ---------- */
    if (payload.video_url && payload.video_url.includes("youtube")) {
      const match = payload.video_url.match(
        /(?:v=|\/)([0-9A-Za-z_-]{11})/
      );

      if (match) {
        payload.thumbnail = `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg`;
      }
    }

    /* ---------- FLAGS ---------- */
    payload.isBreaking =
      payload.isBreaking === true || payload.isBreaking === "true";

    payload.isTrending =
      payload.isTrending === true || payload.isTrending === "true";

    payload.isPublished =
      payload.isPublished === true || payload.isPublished === "true";

    if (payload.isPublished) {
      payload.publishedAt = new Date();
    }

    payload.updatedBy = req.user.sub;

    const updatedVideoNews =
      await videoNewsService.updateVideoNewsById(
        req.params.id,
        payload
      );

    res.status(httpStatus.OK).json({
      message: "Video news updated successfully.",
      videoNews: updatedVideoNews,
      success: true,
    });
  } catch (error) {
    if (req.files?.video_file) {
      deleteVideoFile(req.files.video_file[0].filename);
    }
    throw error;
  }
});

/* ================= DELETE VIDEO NEWS ================= */

const deleteVideoNews = catchAsync(async (req, res) => {
  await videoNewsService.deleteVideoNewsById(req.params.id);

  res.status(httpStatus.OK).json({
    message: "Video news deleted successfully.",
    success: true,
  });
});

/* ================= TOGGLE VIDEO NEWS STATUS ================= */

const toggleVideoNewsStatus = catchAsync(async (req, res) => {
  const videoNews = await videoNewsService.toggleVideoNewsStatus(
    req.params.id
  );

  res.status(httpStatus.OK).json({
    message: `Video news has been ${
      videoNews.isPublished ? "published" : "unpublished"
    }.`,
    videoNews,
    success: true,
  });
});

const getPublishedVideoNews = catchAsync(async (req, res) => {
  const result = await videoNewsService.getPublishedVideoNews();

  res.status(httpStatus.OK).json({
    success: true,
    message: "Published video news fetched successfully",
    results: result,
  });
});
/* ================= PUBLIC VIDEO NEWS BY SLUG ================= */

const getPublicVideoNewsBySlug = catchAsync(async (req, res) => {
  const { slug } = req.params;

  const videoNews =
    await videoNewsService.getPublicVideoNewsBySlug(slug);

  if (!videoNews) {
    throw new ApiError(
      httpStatus.NOT_FOUND,
      "Video news not found"
    );
  }

  res.status(httpStatus.OK).json({
    success: true,
    videoNews,
  });
});

/* ================= EXPORT ================= */

module.exports = {
  createVideoNews,
  getVideoNews,
  getVideoNewsById,
  updateVideoNews,
  deleteVideoNews,
  toggleVideoNewsStatus,
  getPublishedVideoNews,
  getPublicVideoNewsBySlug,
};
