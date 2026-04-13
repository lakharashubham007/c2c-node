const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const { Authentication, Authorization } = require("../../../middleware");
const { articleController } = require("../../../controllers");

const router = express.Router();

const uploadDir = path.join(__dirname, "../../../images");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const sanitized = file.originalname.trim().replace(/\s+/g, "_");
    cb(null, `${uniqueSuffix}_${sanitized}`);
  },
});

const upload = multer({ storage });
const uploadFields = upload.fields([
  { name: "thumbnail", maxCount: 1 },
  { name: "gallery_images", maxCount: 10 },
]);

router.post(
  "/create-article",
  Authentication,
  Authorization,
  uploadFields,
  articleController.createArticle
);

router.get(
  "/articles-list",
  Authentication,
  articleController.getAllArticles
);

router.get(
  "/get-article/:id",
  Authentication,
  Authorization,
  articleController.getById
);

router.put(
  "/update-article/:id",
  Authentication,
  Authorization,
  uploadFields,
  articleController.updateArticle
);

router.delete(
  "/delete-article/:id",
  Authentication,
  Authorization,
  articleController.deleteArticle
);

router.patch(
  "/update-article-status/:id",
  Authentication,
  Authorization,
  articleController.changeStatus
);

module.exports = router;
