const mongoose = require("mongoose");
const slugify = require("../utils/slugify");

const shortNewsSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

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

    thumbnail: {
      type: String,
      trim: true,
    },

    videoType: {
      type: String,
      enum: ["url", "file"],
    },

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
      default: false,
    },

    status: {
      type: Boolean,
      default: false,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      default: null,
    },
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  }
);

shortNewsSchema.pre("validate", async function (next) {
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

const ShortNews = mongoose.model("ShortNews", shortNewsSchema);
module.exports.ShortNews = ShortNews;
