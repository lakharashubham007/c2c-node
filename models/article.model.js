const mongoose = require("mongoose");

const articleSchema = new mongoose.Schema(
  {
    /* ================= BASIC CONTENT ================= */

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
      type: String, // HTML / Markdown
      required: true,
    },

    thumbnail: {
      type: String, // main cover image
      required: true,
    },

    gallery_images: [
        {
          type: String,
        },
      ],
  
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

    tags: {
      type: [String], // SEO + related articles
      default: [],
    },

    /* ================= AUTHOR SYSTEM ================= */

    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admins", // or Authors
      required: true,
    },
    /* ================= SEO ================= */

    metaTitle: {
      type: String,
      default: null,
    },

    metaDescription: {
      type: String,
      default: null,
    },

    metaKeywords: {
      type: [String],
      default: [],
    },

    /* ================= ARTICLE METADATA ================= */

    readingTime: {
      type: Number, // minutes
      default: 0,
    },

    language: {
      type: String,
      default: "en",
    },

    sourceName: {
      type: String, // if content is syndicated
      default: null,
    },

    sourceUrl: {
      type: String,
      default: null,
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

    isTrending: {
      type: Boolean,
      default: false,
    },

    allowComments: {
      type: Boolean,
      default: true,
    },

    /* ================= STATS ================= */

    views: {
      type: Number,
      default: 0,
    },

    likes: {
      type: Number,
      default: 0,
    },

    shares: {
      type: Number,
      default: 0,
    },

    /* ================= STATUS ================= */

    status: {
      type: Boolean,
      default: true, // published / unpublished
    },
  },
  {
    timestamps: true,
  }
);

const Article = mongoose.model("Article", articleSchema);

module.exports.Article = Article;
