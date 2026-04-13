const express = require("express");
const multer = require("multer");
const path = require("path");
const router = express.Router();

const { shortNewsController } = require("../../../controllers");
const { Authentication, Authorization } = require("../../../middleware");
const { getFolderSize } = require("../../../utils/fileHelper");

/* ================= CONFIG ================= */

const MAX_STORAGE = 2 * 1024 * 1024 * 1024; // 2GB
const VIDEO_FOLDER = "videos";
const IMAGE_FOLDER = "images";

/* ================= MULTER STORAGE ================= */

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    try {
      if (file.fieldname === "video_file") {
        const folderSize = getFolderSize(VIDEO_FOLDER);
        if (folderSize >= MAX_STORAGE) {
          return cb(
            new Error("Video storage is full (2GB limit reached)."),
            null
          );
        }
        cb(null, VIDEO_FOLDER);
      }

      else if (file.fieldname === "thumbnail") {
        cb(null, IMAGE_FOLDER);
      }

      else {
        cb(new Error("Invalid file field"), null);
      }
    } catch (err) {
      cb(err, null);
    }
  },

  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const cleanName = file.originalname.trim().replace(/\s+/g, "_");
    cb(null, `${uniqueSuffix}_${cleanName}`);
  },
});

/* ================= FILE FILTER ================= */

const fileFilter = (req, file, cb) => {
  // 🎥 Video
  if (file.fieldname === "video_file") {
    if (file.mimetype.startsWith("video/")) {
      cb(null, true);
    } else {
      cb(new Error("Only video files are allowed!"), false);
    }
  }

  // 🖼 Thumbnail
  else if (file.fieldname === "thumbnail") {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed for thumbnail!"), false);
    }
  }

  else {
    cb(new Error("Invalid file field"), false);
  }
};

/* ================= UPLOAD CONFIG ================= */

const upload = multer({
  storage,
  fileFilter,
}).fields([
  { name: "video_file", maxCount: 1 },
  { name: "thumbnail", maxCount: 1 },
]);

/* ================= ROUTES ================= */

// ➕ Create Short News
router.post(
  "/create-short-news",
  Authentication,
  Authorization,
  upload,
  shortNewsController.createShortNews
);

// 📄 List Short News
router.get(
  "/short-news-list",
  Authentication,
  shortNewsController.getShortNews
);

// 🔍 Get Short News by ID
router.get(
  "/get-short-news/:id",
  Authentication,
  Authorization,
  shortNewsController.getShortNewsById
);

// ✏️ Update Short News
router.put(
  "/edit-short-news/:id",
  Authentication,
  Authorization,
  upload,
  shortNewsController.updateShortNews
);

// 🗑 Delete Short News
router.delete(
  "/delete-short-news/:id",
  Authentication,
  Authorization,
  shortNewsController.deleteShortNews
);

// 🔄 Toggle Status
router.patch(
  "/update-short-news-status/:id",
  Authentication,
  Authorization,
  shortNewsController.toggleShortNewsStatus
);

module.exports = router;
