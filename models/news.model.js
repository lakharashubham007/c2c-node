const mongoose = require("mongoose");

const newsSchema = new mongoose.Schema(
  {
    /* ================= BASIC INFO ================= */

    title: {
      type: String,
      required: true,
      trim: true,
    },

    subtitle: {
      type: String,
      trim: true,
    },

    description: {
      type: String,
    },

    article: {
      type: String, // CKEditor HTML
      required: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
    },

    /* ================= CATEGORY ================= */

    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    subCategoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SubCategory",
    },

    tags: [
      {
        type: String,
        trim: true,
      },
    ],

    /* ================= AUTHOR ================= */

    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admins",
      required: true,
    },

    /* ================= MEDIA ================= */

    cover_image: {
      type: String,
      trim: true,
    },

    thumbnail: {
      type: String,
      trim: true,
    },

    gallery_images: [
      {
        type: String,
      },
    ],

    videoUrl: {
      type: String,
    },

    video_url: {
      type: String,
      trim: true,
    },

    embed_code: {
      type: String,
      trim: true,
    },

    isVideoNews: {
      type: Boolean,
      default: false,
    },

    /* ================= BREAKING NEWS ================= */

    breakingShortTitle: {
      type: String,
    },

    isBreaking: {
      type: Boolean,
      default: false,
    },

    /* ================= TOP STORIES (NEW) ================= */

    isTopStory: {
      type: Boolean,
      default: false,
      index: true,
    },

    topStoryOrder: {
      type: Number,
      default: 0,
      index: true,
    },

    topStoryExpireAt: {
      type: Date,
    },

    /* ================= PUBLISHING ================= */

    publishDateTime: {
      type: Date,
    },

    expireDateTime: {
      type: Date,
    },

    reading_time: {
      type: String,
      trim: true,
    },

    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
    },

    isPublished: {
      type: Boolean,
      default: false,
      index: true,
    },

    /* ================= ANALYTICS ================= */

    viewCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

/* ================= INDEXES ================= */

// Fast homepage top stories query
newsSchema.index({
  isTopStory: 1,
  isPublished: 1,
  publishDateTime: -1,
  topStoryOrder: 1,
});

const News = mongoose.model("News", newsSchema);

module.exports.News = News;
