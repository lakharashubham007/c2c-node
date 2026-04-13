const httpStatus = require("http-status");
const { LatestReview } = require("../models");
const ApiError = require("../utils/ApiError");

/* ================= CREATE ================= */

const createLatestReview = async (reviewBody) => {
  return LatestReview.create(reviewBody);
};

/* ================= LIST (PAGINATION + SEARCH + FILTER) ================= */
const queryLatestReviews = async (options) => {
  const page = parseInt(options.page, 10) || 1;
  const limit = parseInt(options.limit, 10) || 10;
  const sortBy = options.sortBy || "createdAt";
  const sortDirection = options.sortDirection || "desc";
  const search = options.search || "";
  const categoryId = options.categoryId || null;
  const subCategoryId = options.subCategoryId || null;

  const skip = (page - 1) * limit;

  const match = {};

  /* ================= SEARCH ================= */
  if (search) {
    match.$or = [
      { title: { $regex: search, $options: "i" } },
      { shortDescription: { $regex: search, $options: "i" } },
    ];
  }

  /* ================= FILTER ================= */
  if (categoryId) match.categoryId = categoryId;
  if (subCategoryId) match.subCategoryId = subCategoryId;

  const sort = {};
  sort[sortBy] = sortDirection === "desc" ? -1 : 1;

  const pipeline = [
    { $match: match },

    /* ================= CATEGORY ================= */
    {
      $lookup: {
        from: "categories",           // collection name
        localField: "categoryId",
        foreignField: "_id",
        as: "category",
      },
    },
    {
      $unwind: {
        path: "$category",
        preserveNullAndEmptyArrays: true,
      },
    },

    /* ================= SUB CATEGORY ================= */
    {
      $lookup: {
        from: "subcategories",
        localField: "subCategoryId",
        foreignField: "_id",
        as: "subCategory",
      },
    },
    {
      $unwind: {
        path: "$subCategory",
        preserveNullAndEmptyArrays: true,
      },
    },

    /* ================= AUTHOR ================= */
    {
      $lookup: {
        from: "admins",              // or "authors"
        localField: "authorId",
        foreignField: "_id",
        as: "author",
      },
    },
    {
      $unwind: {
        path: "$author",
        preserveNullAndEmptyArrays: true,
      },
    },

    /* ================= SORT & PAGINATION ================= */
    { $sort: sort },
    { $skip: skip },
    { $limit: limit },
  ];

  const results = await LatestReview.aggregate(pipeline);
  const totalResults = await LatestReview.countDocuments(match);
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

const getLatestReviewById = async (id) => {
  return LatestReview.findById(id)
    .populate("categoryId", "categoryName slug")
    .populate("subCategoryId", "subCategoryName slug")
    .populate("authorId", "firstName lastName");
};

/* ================= UPDATE ================= */

const updateLatestReviewById = async (reviewId, updateBody) => {
  const review = await getLatestReviewById(reviewId);
  if (!review) {
    throw new ApiError(httpStatus.NOT_FOUND, "Latest review not found");
  }

  // ✅ Always publish → expiryDate must be null
  if (updateBody.alwaysPublish === true) {
    updateBody.expiryDate = null;
  }

  Object.assign(review, updateBody);
  await review.save();
  return review;
};

/* ================= DELETE ================= */

const deleteLatestReviewById = async (reviewId) => {
  const review = await getLatestReviewById(reviewId);
  if (!review) {
    throw new ApiError(httpStatus.NOT_FOUND, "Latest review not found");
  }

  await review.deleteOne();
  return review;
};

/* ================= TOGGLE STATUS ================= */

const toggleLatestReviewStatus = async (reviewId) => {
  const review = await getLatestReviewById(reviewId);
  if (!review) {
    throw new ApiError(httpStatus.NOT_FOUND, "Latest review not found");
  }

  review.isFeatured = !review.isFeatured;
  await review.save();
  return review;
};

/* ================= PUBLISHED REVIEWS (FRONTEND) ================= */

const getPublishedLatestReviews = async (options = {}) => {
  const now = new Date();
  const limit = parseInt(options.limit, 10) || 10;

  return LatestReview.find({
    isFeatured: true,

    // ✅ must be published
    publishDate: { $lte: now },

    // ✅ expiry logic
    $or: [
      { alwaysPublish: true },
      {
        alwaysPublish: false,
        $or: [
          { expiryDate: null },
          { expiryDate: { $gte: now } },
        ],
      },
    ],
  })
    .sort({ publishDate: -1 })
    .limit(limit)
    .populate("categoryId", "categoryName slug")
    .populate("authorId", "firstName lastName")
    .populate("subCategoryId", "subCategoryName");
};

const getPublicReviewBySlug = async (slug) => {
  const now = new Date();

  /* ===============================
     1️⃣ FETCH MAIN REVIEW
  ================================ */
  const review = await LatestReview.findOne({
    slug,
    isFeatured: true,

    publishDate: { $lte: now },

    $or: [
      { alwaysPublish: true },
      {
        alwaysPublish: false,
        $or: [
          { expiryDate: null },
          { expiryDate: { $gte: now } },
        ],
      },
    ],
  })
    .populate("categoryId", "categoryName slug")
    .populate("authorId", "firstName lastName")
    .populate("subCategoryId", "subCategoryName");

  if (!review) return null;

  /* ===============================
     2️⃣ FETCH RELATED REVIEWS
  ================================ */
  const relatedReview = await LatestReview.find({
    _id: { $ne: review._id },
    categoryId: review.categoryId._id,
    isFeatured: true,

    publishDate: { $lte: now },

    $or: [
      { alwaysPublish: true },
      {
        alwaysPublish: false,
        $or: [
          { expiryDate: null },
          { expiryDate: { $gte: now } },
        ],
      },
    ],
  })
    .sort({ publishDate: -1 })
    .limit(6)
    .populate("authorId", "firstName lastName")
    .populate("categoryId", "categoryName slug");

  return {
    review,
    relatedReview,
  };
};

/* ================= INCREASE VIEW COUNT ================= */

const increaseReviewViews = async (reviewId) => {
  return LatestReview.findByIdAndUpdate(
    reviewId,
    { $inc: { views: 1 } },
    { new: true }
  );
};

/* ================= EXPORT ================= */

module.exports = {
  createLatestReview,
  queryLatestReviews,
  getLatestReviewById,
  updateLatestReviewById,
  deleteLatestReviewById,
  toggleLatestReviewStatus,
  getPublishedLatestReviews,
  increaseReviewViews,
  getPublicReviewBySlug,
};
