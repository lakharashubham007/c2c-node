const mongoose = require("mongoose");
const slugify = require("../utils/slugify");

const videoNewsSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    shortDescription: { type: String },
    fullDescription: { type: String },
    slug: {
      type: String,
      unique: true,
      index: true,
    },
    video_url: {
      type: String,
      trim: true,
      required: true,
    },
    videoType: {
      type: String,
      enum: ["url", "file"],
    },
    thumbnail: { type: String, required: true },
    reporterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admins",
      required: true,
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    subCategoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SubCategory",
    },
    tags: [String],
    isBreaking: Boolean,
    isTrending: Boolean,
    isPublished: { type: Boolean, default: false },
    publishedAt: Date,
    views: { type: Number, default: 0 },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admins",
      required: true,
    },
  },
  { timestamps: true }
);

videoNewsSchema.pre("validate", async function (next) {
  if (this.slug && !this.isModified("title")) {
    return next();
  }

  if (!this.title) {
    return next();
  }

  const baseSlug = slugify(this.title);

  // YYYY-MM-DD
  const dateStr = new Date().toISOString().split("T")[0];

  const Model = mongoose.model("ShortNews");

  let counter = 0;
  let uniqueSlug;

  do {
    uniqueSlug =
      counter === 0
        ? `${baseSlug}-${dateStr}`
        : `${baseSlug}-${dateStr}-${counter}`;

    counter++;
  } while (
    await Model.findOne({
      slug: uniqueSlug,
      _id: { $ne: this._id },
    })
  );

  this.slug = uniqueSlug;
  next();
});

const VideoNews = mongoose.model("VideoNews", videoNewsSchema);

module.exports.VideoNews = VideoNews;
