const httpStatus = require("http-status");
const mongoose = require("mongoose");
const catchAsync = require("../utils/catchAsync");
const { articleService } = require("../services");
const SubCategory = require("../models/subCategory.model");

// Define the allowed status values for articles
const STATUS_ENUM = ["draft", "review", "scheduled", "published", "archived"];

/**
 * Safely parses a value to a boolean.
 * Handles boolean, string, and number inputs.
 * @param {any} value - The value to parse
 * @param {boolean} defaultValue - Default value if parsing fails
 * @returns {boolean} The parsed boolean value
 */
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

/**
 * Parses a value into an array of strings.
 * Handles arrays, JSON strings, and comma-separated strings.
 * @param {any} value - The value to parse
 * @returns {string[]} The parsed array
 */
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

/**
 * Parses a value into a Date object.
 * Returns undefined if the value is invalid.
 * @param {any} value - The value to parse
 * @returns {Date|undefined} The parsed date or undefined
 */
const parseDateField = (value) => {
  if (!value) {
    return undefined;
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
};

/**
 * Builds the payload object for article creation/update from request data.
 * Handles file uploads, body data, and validation.
 * @param {object} req - The Express request object
 * @returns {object} The cleaned payload for article service
 */
const buildArticlePayload = (req) => {
  const { body, files = {} } = req;

  const statusValue =
    typeof body.status === "string" ? body.status.toLowerCase() : body.status;

  // Declare file variables first to avoid temporal dead zone errors
  const thumbnailFile = files.thumbnailImage?.[0] ;
  const galleryFiles = files.gallery_images || [];

  // Parse existing gallery images from body
  let galleryImages = parseArrayField(
    body.existing_gallery_images ?? body.gallery_images ?? body.gallery
  );

  // Add uploaded gallery files to the array
  if (galleryFiles.length) {
    galleryImages = [
      ...galleryImages,
      ...galleryFiles.map((file) => file.filename),
    ];
  }

  // Build the main payload object
  const payload = {
    title: body.title,
    slug: body.slug?.trim(),
    shortDescription: body.shortDescription,
    content: body.content,
    categoryId:
      body.categoryId && typeof body.categoryId === "object"
        ? body.categoryId._id
        : body.categoryId && body.categoryId !== "[object Object]"
          ? body.categoryId
          : undefined,
    subCategoryId:
      body.subCategoryId && typeof body.subCategoryId === "object"
        ? body.subCategoryId._id
        : body.subCategoryId && body.subCategoryId !== "[object Object]"
          ? body.subCategoryId
          : undefined,
    tags: undefined, // Will be set below if present
    authorId:
      body.authorId && typeof body.authorId === "object"
        ? body.authorId._id
        : body.authorId && body.authorId !== "[object Object]"
          ? body.authorId
          : undefined,
    readingTime: body.readingTime,
    sourceName: body.sourceName,
    sourceUrl: body.sourceUrl,
    alwaysPublish: parseBoolean(body.alwaysActive, true),
    expiryDate: parseDateField(body.expiredDate),
    isTrending: parseBoolean(body.isTrending, false),
    publishDate: parseDateField(body.publishDate) || new Date(),
    thumbnail: thumbnailFile
      ? thumbnailFile.filename
      : req.body.thumbnailImage === ""
        ? null
        : req.body.thumbnailImage || req.body.thumbnailImage,
    gallery_images: galleryImages,
  };

  // Parse and set tags if provided
  const tags = parseArrayField(body.tags ?? body.tag);
  if (tags.length) {
    payload.tags = tags;
  }

  return payload;
};

/**
 * Creates a new article.
 * Handles file uploads, data validation, and subcategory creation if needed.
 */
const createArticle = async (req, res) => {
  try {
    // Get the logged-in user ID from JWT
    const userId = req.user?.sub || null;

    /* ---------------- FILES FROM MULTER ---------------- */
    const thumbnail = req.files?.thumbnail?.[0]?.filename || null;
    const galleryImages =
      req.files?.gallery_images?.map((file) => file.filename) || [];

    /* ---------------- VALIDATION ---------------- */
    const errors = [];
    if (!thumbnail) {
      errors.push("Thumbnail is required");
    }
    if (errors.length > 0) {
      return res
        .status(400)
        .json({ success: false, message: errors.join(", ") });
    }

    /* ---------------- BUILD PAYLOAD ---------------- */
    const payload = buildArticlePayload(req);

    // Override with processed files
    payload.thumbnail = thumbnail;
    payload.gallery_images = galleryImages;

    // Add meta
    payload.createdBy = userId;
    payload.updatedBy = userId;

    // Handle custom subcategory creation if subCategoryId is not a valid ObjectId
    if (
      payload.subCategoryId &&
      !mongoose.Types.ObjectId.isValid(payload.subCategoryId)
    ) {
      const newSub = new SubCategory({
        subCategoryName: payload.subCategoryId,
        categoryId: payload.categoryId,
        isActive: true,
        createdBy: userId,
      });
      const saved = await newSub.save();
      payload.subCategoryId = saved._id;
    }

    /* ---------------- SERVICE CALL ---------------- */
    const result = await articleService.createArticle(payload);

    return res.status(201).json(result);
  } catch (error) {
    console.error("Error creating article:", error);

    return res.status(error.status || 500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

/**
 * Retrieves all articles with pagination and search.
 */
const getAllArticles = catchAsync(async (req, res) => {
  const { page, limit, search } = req.query;
  const result = await articleService.getAllArticles({ page, limit, search });
  res.status(httpStatus.OK).json({ success: true, data: result });
});

/**
 * Retrieves a single article by ID.
 */
const getById = catchAsync(async (req, res) => {
  const article = await articleService.getArticleById(req.params.id);
  if (!article) {
    return res
      .status(httpStatus.NOT_FOUND)
      .json({ success: false, message: "Article not found" });
  }
  res.status(httpStatus.OK).json({ success: true, data: article });
});

/**
 * Updates an existing article.
 * Handles payload building, subcategory creation, and service call.
 */
const updateArticle = catchAsync(async (req, res) => {
  const payload = buildArticlePayload(req);

  /* ---------------- VALIDATION ---------------- */
  if (!payload.thumbnail) {
    return res
      .status(400)
      .json({ success: false, message: "Thumbnail is required" });
  }

  payload.updated_by = req.user?.sub;

  // Handle custom subcategory creation if needed
  if (
    payload.subCategoryId &&
    !mongoose.Types.ObjectId.isValid(payload.subCategoryId)
  ) {
    const newSub = new SubCategory({
      subCategoryName: payload.subCategoryId,
      categoryId: payload.categoryId,
      isActive: true,
      createdBy: req.user?.sub,
    });
    const saved = await newSub.save();
    payload.subCategoryId = saved._id;
  }

  const updatedArticle = await articleService.updateArticle(
    req.params.id,
    payload
  );
  if (!updatedArticle) {
    return res
      .status(httpStatus.NOT_FOUND)
      .json({ success: false, message: "Article not found" });
  }
  res.status(httpStatus.OK).json({
    success: true,
    message: "Article updated successfully",
    data: updatedArticle,
  });
});

/**
 * Deletes an article by ID.
 */
const deleteArticle = catchAsync(async (req, res) => {
  const deletedArticle = await articleService.deleteArticle(req.params.id);
  if (!deletedArticle) {
    return res
      .status(httpStatus.NOT_FOUND)
      .json({ success: false, message: "Article not found" });
  }
  res
    .status(httpStatus.OK)
    .json({ success: true, message: "Article deleted successfully" });
});

/**
 * Changes the status of an article.
 * Validates the status against allowed values.
 */
const changeStatus = catchAsync(async (req, res) => {
  const { status } = req.body;
  console.log(status);

  const updatedArticle = await articleService.changeStatus(
    req.params.id,
    status
  );
  if (!updatedArticle) {
    return res
      .status(httpStatus.NOT_FOUND)
      .json({ success: false, message: "Article not found" });
  }

  res.status(httpStatus.OK).json({
    success: true,
    message: "Article status updated",
    data: updatedArticle,
  });
});

/**
 * Retrieves public articles (published and not expired).
 */
const getPublicArticles = catchAsync(async (req, res) => {
  // Call service layer
  const result = await articleService.getPublicArticles();

  // Send response
  res.status(httpStatus.OK).json({
    articles: result, // array of articles
    success: true,
  });
});

/* ---------------- GET PUBLIC ARTICLE BY SLUG ---------------- */
/**
 * Retrieves a public article by its slug.
 * Only returns published, non-expired articles.
 */
const getPublicArticleBySlug = catchAsync(async (req, res) => {
  const { slug } = req.params;

  // Call service layer
  const article = await articleService.getPublicArticleBySlug(slug);

  if (!article) {
    return res.status(httpStatus.NOT_FOUND).json({
      success: false,
      message: "Article not found, unpublished, or expired",
    });
  }

  // Send response
  res.status(httpStatus.OK).json({
    success: true,
    article,
  });
});

module.exports = {
  createArticle,
  getAllArticles,
  getById,
  updateArticle,
  deleteArticle,
  changeStatus,
  getPublicArticles,
  getPublicArticleBySlug,
};
