const express = require("express");
const multer = require("multer");
const path = require("path");
const router = express.Router();

const { videoNewsController } = require("../../../controllers");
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
      // 🎥 Long Video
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

      // 🖼 Thumbnail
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
  // 🎥 Video File
  if (file.fieldname === "video_file") {
    if (file.mimetype.startsWith("video/")) {
      cb(null, true);
    } else {
      cb(new Error("Only video files are allowed!"), false);
    }
  }

  // 🖼 Thumbnail Image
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

// ➕ Create Long Video News
router.post(
  "/create-video-news",
  Authentication,
  Authorization,
  upload,
  videoNewsController.createVideoNews
);

// 📄 List Long Video News
router.get(
  "/video-news-list",
  Authentication,
  videoNewsController.getVideoNews
);

// 🔍 Get Long Video News by ID
router.get(
  "/get-video-news/:id",
  Authentication,
  Authorization,
  videoNewsController.getVideoNewsById
);

// ✏️ Update Long Video News
router.put(
  "/edit-video-news/:id",
  Authentication,
  Authorization,
  upload,
  videoNewsController.updateVideoNews
);

// 🗑 Delete Long Video News
router.delete(
  "/delete-video-news/:id",
  Authentication,
  Authorization,
  videoNewsController.deleteVideoNews
);

// 🔄 Toggle Publish Status
router.patch(
  "/update-video-news-status/:id",
  Authentication,
  Authorization,
  videoNewsController.toggleVideoNewsStatus
);

module.exports = router;
