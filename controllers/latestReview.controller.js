const httpStatus = require("http-status");
const catchAsync = require("../utils/catchAsync");
const { latestReviewService } = require("../services");
const ApiError = require("../utils/ApiError");

/* ================= CREATE LATEST REVIEW ================= */

const createLatestReview = catchAsync(async (req, res) => {
  let payload = { ...req.body };

  /* ---------- THUMBNAIL ---------- */
  if (req.files?.thumbnail) {
    payload.thumbnail = req.files.thumbnail[0].filename;
  } else {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Thumbnail image is required."
    );
  }

  /* ---------- ALWAYS PUBLISH ---------- */
  if (payload.alwaysPublish === true || payload.alwaysPublish === "true") {
    payload.expiryDate = null;
    payload.alwaysPublish = true;
  }

  /* ---------- AUTHOR ---------- */
  payload.authorId = req.user.sub;

  const review = await latestReviewService.createLatestReview(payload);

  res.status(httpStatus.CREATED).json({
    message: "Latest review created successfully.",
    review,
    success: true,
  });
});

/* ================= GET ALL LATEST REVIEWS ================= */

const getLatestReviews = catchAsync(async (req, res) => {
  const {
    page,
    limit,
    sortBy,
    sortDirection,
    search,
    categoryId,
    subCategoryId,
  } = req.query;

  const options = {
    page,
    limit,
    sortBy,
    sortDirection,
    search,
    categoryId,
    subCategoryId,
  };

  const result = await latestReviewService.queryLatestReviews(options);

  res.status(httpStatus.OK).json({
    message: "Latest reviews fetched successfully.",
    ...result,
    success: true,
  });
});

/* ================= GET REVIEW BY ID ================= */

const getLatestReviewById = catchAsync(async (req, res) => {
  const review = await latestReviewService.getLatestReviewById(
    req.params.id
  );

  if (!review) {
    throw new ApiError(httpStatus.NOT_FOUND, "Latest review not found.");
  }

  res.status(httpStatus.OK).json({
    message: "Latest review fetched successfully.",
    review,
    success: true,
  });
});

/* ================= UPDATE LATEST REVIEW ================= */

const updateLatestReview = catchAsync(async (req, res) => {
  let payload = { ...req.body };

  /* ---------- THUMBNAIL UPDATE ---------- */
  if (req.files?.thumbnail) {
    payload.thumbnail = req.files.thumbnail[0].filename;
  }

  /* ---------- ALWAYS PUBLISH ---------- */
  if (payload.alwaysPublish === true || payload.alwaysPublish === "true") {
    payload.expiryDate = null;
    payload.alwaysPublish = true;
  }

  payload.updatedBy = req.user.sub;

  const updatedReview =
    await latestReviewService.updateLatestReviewById(
      req.params.id,
      payload
    );

  res.status(httpStatus.OK).json({
    message: "Latest review updated successfully.",
    review: updatedReview,
    success: true,
  });
});

/* ================= DELETE LATEST REVIEW ================= */

const deleteLatestReview = catchAsync(async (req, res) => {
  await latestReviewService.deleteLatestReviewById(req.params.id);

  res.status(httpStatus.OK).json({
    message: "Latest review deleted successfully.",
    success: true,
  });
});

/* ================= TOGGLE STATUS ================= */

const toggleLatestReviewStatus = catchAsync(async (req, res) => {
  const review =
    await latestReviewService.toggleLatestReviewStatus(req.params.id);

  res.status(httpStatus.OK).json({
    message: `Latest review has been ${
      review.isFeatured ? "activated" : "deactivated"
    }.`,
    review,
    success: true,
  });
});

/* ================= PUBLIC LATEST REVIEWS ================= */

const loadPublishedLatestReviews = catchAsync(async (req, res) => {
  const { limit } = req.query;

  const reviews =
    await latestReviewService.getPublishedLatestReviews({ limit });

  res.status(httpStatus.OK).json({
    success: true,
    reviews,
  });
});

const getPublicReviewBySlug = catchAsync(async (req, res) => {
  const { slug } = req.params;

  // Call service layer
  const review = await latestReviewService.getPublicReviewBySlug(slug);

  if (!review) {
    return res.status(httpStatus.NOT_FOUND).json({
      success: false,
      message: "Review not found, unpublished, or expired",
    });
  }

  // Send response
  res.status(httpStatus.OK).json({
    success: true,
    review,
  });
});

/* ================= INCREASE VIEW COUNT ================= */

const increaseReviewViews = catchAsync(async (req, res) => {
  const review =
    await latestReviewService.increaseReviewViews(req.params.id);

  res.status(httpStatus.OK).json({
    success: true,
    review,
  });
});

/* ================= EXPORT ================= */

module.exports = {
  createLatestReview,
  getLatestReviews,
  getLatestReviewById,
  updateLatestReview,
  deleteLatestReview,
  toggleLatestReviewStatus,
  loadPublishedLatestReviews,
  increaseReviewViews,
  getPublicReviewBySlug,
};
