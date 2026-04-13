const express = require("express");
const multer = require("multer");
const path = require("path");
const router = express.Router();

const { latestReviewController } = require("../../../controllers");
const { Authentication, Authorization } = require("../../../middleware");

/* ================= CONFIG ================= */

const IMAGE_FOLDER = "images";

/* ================= MULTER STORAGE ================= */

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    try {
      if (file.fieldname === "thumbnail") {
        cb(null, IMAGE_FOLDER);
      } else {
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
  if (file.fieldname === "thumbnail") {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed for thumbnail!"), false);
    }
  } else {
    cb(new Error("Invalid file field"), false);
  }
};

/* ================= UPLOAD CONFIG ================= */

const upload = multer({
  storage,
  fileFilter,
}).fields([{ name: "thumbnail", maxCount: 1 }]);

/* ================= ROUTES ================= */

/* ➕ Create Latest Review */
router.post(
  "/create-latest-review",
  Authentication,
  Authorization,
  upload,
  latestReviewController.createLatestReview
);

/* 📄 List Latest Reviews (Admin) */
router.get(
  "/latest-review-list",
  Authentication,
  latestReviewController.getLatestReviews
);

/* 🔍 Get Review By ID */
router.get(
  "/get-latest-review/:id",
  Authentication,
  Authorization,
  latestReviewController.getLatestReviewById
);

/* ✏️ Update Latest Review */
router.put(
  "/edit-latest-review/:id",
  Authentication,
  Authorization,
  upload,
  latestReviewController.updateLatestReview
);

/* 🗑 Delete Latest Review */
router.delete(
  "/delete-latest-review/:id",
  Authentication,
  Authorization,
  latestReviewController.deleteLatestReview
);

/* 🔄 Toggle Status */
router.patch(
  "/update-latest-review-status/:id",
  Authentication,
  Authorization,
  latestReviewController.toggleLatestReviewStatus
);


/* 🌍 Public Published Reviews */
router.get(
  "/published-latest-reviews",
  latestReviewController.loadPublishedLatestReviews
);

/* 👁 Increase View Count */
router.patch(
  "/increase-review-views/:id",
  latestReviewController.increaseReviewViews
);

module.exports = router;
