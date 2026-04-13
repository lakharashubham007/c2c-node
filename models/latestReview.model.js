const mongoose = require("mongoose");

const latestReviewSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
    },

    shortDescription: {
      type: String,
      required: true,
    },

    content: {
      type: String, // full review (HTML / markdown)
      required: true,
    },
    tags: {
      type: [String], // SEO + related articles
      default: [],
    },
    thumbnail: {
      type: String, // image URL
      required: true,
    },

    rating: {
      type: Number,
      min: 0,
      max: 5,
      required: true,
    },

    /* ================= CATEGORY SYSTEM ================= */

    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    subCategoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SubCategory",
      default: null,
    },

    /* ================= AUTHOR SYSTEM ================= */

    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admins", // or "Author"
      required: true,
    },

    /* ================= PUBLISH CONTROL ================= */

    publishDate: {
      type: Date,
      required: true,
    },

    expiryDate: {
      type: Date,
      default: null,
    },

    alwaysPublish: {
      type: Boolean,
      default: true,
    },

    /* ================= FLAGS ================= */

    isFeatured: {
      type: Boolean,
      default: false,
    },

    views: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const LatestReview = mongoose.model("LatestReview", latestReviewSchema);

module.exports.LatestReview = LatestReview;
