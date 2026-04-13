const httpStatus = require("http-status");
const catchAsync = require("../utils/catchAsync");
const { newsService } = require("../services");

const STATUS_ENUM = ["draft", "review", "scheduled", "published", "archived"];

const parseBoolean = (value, defaultValue = false) => {
  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "string") {
    return ["true", "1", "yes", "on"].includes(value.toLowerCase());
  }

  if (typeof value === "number") {
    return value === 1;
  }

  return defaultValue;
};

const parseArrayField = (value) => {
  if (!value) {
    return [];
  }

  if (Array.isArray(value)) {
    return value.filter(Boolean).map((item) => item.trim());
  }

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return parsed.filter(Boolean).map((item) => String(item).trim());
      }
    } catch (error) {
      return value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
    }
  }

  return [];
};

const parseDateField = (value) => {
  if (!value) {
    return undefined;
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
};

const buildScheduleTime = (publishDate, scheduleTime) => {
  if (!scheduleTime) {
    return undefined;
  }

  const baseDate = parseDateField(publishDate) || new Date();
  const [hours = "0", minutes = "0"] = scheduleTime.split(":");
  const scheduleDate = new Date(baseDate);
  scheduleDate.setHours(parseInt(hours, 10) || 0, parseInt(minutes, 10) || 0, 0, 0);
  return scheduleDate;
};

const cleanPayload = (payload) => {
  const cleaned = {};
  Object.entries(payload).forEach(([key, value]) => {
    if (typeof value === "undefined") {
      return;
    }
    cleaned[key] = value;
  });
  return cleaned;
};

const buildNewsPayload = (req) => {
  const { body, files = {} } = req;

  const statusValue =
    typeof body.status === "string"
      ? body.status.toLowerCase()
      : body.status;

  /* ================= BASE PAYLOAD ================= */

  const payload = {
    /* BASIC */
    title: body.title,
    subtitle: body.subtitle,
    description: body.summary,     // frontend sends summary
    article: body.content,         // frontend sends content
    slug: body.slug?.trim(),

    /* CATEGORY */
    categoryId: body.categoryId,
    subCategoryId: body.subCategoryId || undefined,

    /* TAGS */
    tags: parseArrayField(body["tags[]"] ?? body.tags),

    /* AUTHOR */
    authorId: body.author,

    /* MEDIA */
    video_url: body.videoUrl || undefined,
    embed_code: body.embedCode || undefined,
    isVideoNews: parseBoolean(body.isVideoNews, false),

    /* BREAKING */
    breakingShortTitle: body.breakingShortTitle || undefined,
    isBreaking: parseBoolean(body.isBreaking, false),

    /* STATUS */
    status: ["draft", "published", "archived"].includes(statusValue)
      ? statusValue
      : "draft",

    isPublished: statusValue === "published",

    /* PUBLISHING */
    publishDateTime: parseDateField(body.publishDate),
    expireDateTime: parseDateField(body.expiryDate),

    reading_time: body.readingTime || undefined,
  };

  /* ================= TOP STORY ================= */

  payload.isTopStory = parseBoolean(body.isTopStory, false);

  if (payload.isTopStory) {
    payload.topStoryOrder = Number(body.topStoryOrder || 0);
    payload.topStoryExpireAt = parseDateField(body.topStoryExpireAt);
  }

  /* ================= IMAGES ================= */

  // Cover image
  if (files.cover_image?.[0]) {
    payload.cover_image = files.cover_image[0].filename;
  } else if (body.cover_image) {
    payload.cover_image = body.cover_image;
  }

  // Thumbnail
  if (files.thumbnail?.[0]) {
    payload.thumbnail = files.thumbnail[0].filename;
  } else if (body.thumbnail) {
    payload.thumbnail = body.thumbnail;
  }

  // Gallery images
  let galleryImages = [];

  if (body.existing_gallery_images) {
    try {
      galleryImages = JSON.parse(body.existing_gallery_images);
    } catch (e) {
      galleryImages = [];
    }
  }

  if (files.gallery_images?.length) {
    galleryImages = [
      ...galleryImages,
      ...files.gallery_images.map(file => file.filename),
    ];
  }

  if (galleryImages.length) {
    payload.gallery_images = galleryImages;
  }

  /* ================= FINAL CLEAN ================= */

  return cleanPayload(payload);
};



const createNews = async (req, res) => {
  try {
    // Logged-in user (JWT)
    const userId = req.user?.sub || null;

    /* ---------------- FILES FROM MULTER ---------------- */
    const coverImage =
      req.files?.cover_image?.[0]?.filename || null;

    const thumbnail =
      req.files?.thumbnail?.[0]?.filename || null;

    const galleryImages =
      req.files?.gallery_images?.map((file) => file.filename) || [];

    /* ---------------- BODY DATA ---------------- */
    const data = {
      ...req.body,

      // Images
      cover_image: coverImage,
      thumbnail: thumbnail,
      gallery_images: galleryImages,

      // Boolean safety (multipart sends string)
      isBreaking: req.body.isBreaking === "true",
      isVideoNews: req.body.isVideoNews === "true",

      // Meta
      createdBy: userId,
      updatedBy: userId,
    };

    /* ---------------- SERVICE CALL ---------------- */
    const result = await newsService.createNews(data);

    return res.status(201).json(result);
  } catch (error) {
    console.error("Error creating news:", error);

    return res.status(error.status || 500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

const getAllNews = catchAsync(async (req, res) => {
  const { page, limit, search } = req.query;
  const result = await newsService.getAllNews({ page, limit, search });
  res.status(httpStatus.OK).json({ success: true, data: result });
});

const getById = catchAsync(async (req, res) => {
  const news = await newsService.getNewsById(req.params.id);
  if (!news) {
    return res
      .status(httpStatus.NOT_FOUND)
      .json({ success: false, message: "News not found" });
  }
  res.status(httpStatus.OK).json({ success: true, data: news });
});

const updateNews = catchAsync(async (req, res) => {
  const payload = buildNewsPayload(req);
  payload.updated_by = req.user?.sub;
console.log(payload);

  const updatedNews = await newsService.updateNews(req.params.id, payload);
  if (!updatedNews) {
    return res
      .status(httpStatus.NOT_FOUND)
      .json({ success: false, message: "News not found" });
  }
  res
    .status(httpStatus.OK)
    .json({
      success: true,
      message: "News updated successfully",
      data: updatedNews,
    });
});

const deleteNews = catchAsync(async (req, res) => {
  const deletedNews = await newsService.deleteNews(req.params.id);
  if (!deletedNews) {
    return res
      .status(httpStatus.NOT_FOUND)
      .json({ success: false, message: "News not found" });
  }
  res
    .status(httpStatus.OK)
    .json({ success: true, message: "News deleted successfully" });
});

const changeStatus = catchAsync(async (req, res) => {
  const { status } = req.body;
  if (!status || !STATUS_ENUM.includes(status)) {
    return res.status(httpStatus.BAD_REQUEST).json({
      success: false,
      message: `Status is required and must be one of: ${STATUS_ENUM.join(", ")}`,
    });
  }

  const updatedNews = await newsService.changeStatus(req.params.id, status);
  if (!updatedNews) {
    return res
      .status(httpStatus.NOT_FOUND)
      .json({ success: false, message: "News not found" });
  }

  res
    .status(httpStatus.OK)
    .json({ success: true, message: "News status updated", data: updatedNews });
});

const getPublicNews = catchAsync(async (req, res) => {
  const { categoryId } = req.query;

  // call service layer
  const result = await newsService.getPublicNews(categoryId);

  // send response
  res.status(httpStatus.OK).json({
      news: result,   // array of news
      success: true,
  });
});


/* ---------------- GET PUBLIC NEWS BY SLUG ---------------- */
const getPublicNewsBySlug = catchAsync(async (req, res) => {
  const { slug } = req.params;

  // Call service layer
  const news = await newsService.getPublicNewsBySlug(slug);

  if (!news) {
    return res.status(httpStatus.NOT_FOUND).json({
      success: false,
      message: "News not found, unpublished, or expired",
    });
  }

  // Send response
  res.status(httpStatus.OK).json({
    success: true,
    news,
  });
});

const getPublicNewsByCategory = catchAsync(async (req, res) => {
  const { slug } = req.params;

  const news = await newsService.getPublicNewsByCategorySlug(slug);

  res.status(httpStatus.OK).json({
    success: true,
    news,
  });
});
module.exports = {
  createNews,
  getAllNews,
  getById,
  updateNews,
  deleteNews,
  changeStatus,
  getPublicNews,
  getPublicNewsBySlug,
  getPublicNewsByCategory,
};

