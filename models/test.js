const mongoose = require("mongoose");

const newsSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    summary: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    content: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    sub_category: {
      type: String,
      trim: true,
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    location: {
        type: String,
        trim: true,
      },
    cover_image: {
      type: String,
      trim: true,
    },
    gallery_images: [
      {
        type: String,
      },
    ],
    video_url: {
      type: String,
      trim: true,
    },
    report_source: {
      type: String,
      trim: true,
    },
    reading_time: {
        type: String,
        trim: true,
      },
    social_links: {
      facebook: { type: String, trim: true },
      twitter: { type: String, trim: true },
      instagram: { type: String, trim: true },
      linkedin: { type: String, trim: true },
      youtube: { type: String, trim: true },
    },
    slug: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
      },
    seo_title: {
      type: String,
      trim: true,
      maxlength: 70,
    },
    seo_description: {
      type: String,
      trim: true,
      maxlength: 160,
    },
    seo_keywords: [
      {
        type: String,
        trim: true,
      },
    ],
    author_name: {
        type: String,
        required: true,
        trim: true,
      },
      author_bio: {
        type: String,
        trim: true,
      },
      author_profile_image: {
        type: String,
        trim: true,
      },
      author_social_links: {
        facebook: { type: String, trim: true },
        twitter: { type: String, trim: true },
        instagram: { type: String, trim: true },
        linkedin: { type: String, trim: true },
        youtube: { type: String, trim: true },
      },
    is_breaking: {
      type: Boolean,
      default: false,
    },
    is_featured: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
    },
    publish_date: {
      type: Date,
    },
    views_count: {
      type: Number,
      default: 0,
    },
    created_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },
    updated_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
    },
    created_at: {
      type: Date,
      default: Date.now,
    },
    updated_at: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

const News = mongoose.model("News", newsSchema);

module.exports.News = News;